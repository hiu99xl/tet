// When a wish is posted, turn it into a Vietnamese MP3 so every screen can play it,
// including TV browsers (Samsung Tizen) that have no built-in speech.
const { onDocumentCreated, onDocumentDeleted } = require('firebase-functions/v2/firestore');
const { setGlobalOptions, logger } = require('firebase-functions/v2');
const admin = require('firebase-admin');
const { TextToSpeechClient } = require('@google-cloud/text-to-speech');

admin.initializeApp();
// same region as the Firestore database; few instances keeps a spam burst cheap
setGlobalOptions({ region: 'asia-southeast1', maxInstances: 3 });

const tts = new TextToSpeechClient();
const EMOJI = /[\p{Extended_Pictographic}️‍]/gu;
// WaveNet sounds natural (1M free characters a month); Standard is the fallback (4M free)
const VOICES = ['vi-VN-Wavenet-A', 'vi-VN-Standard-A'];

const clean = (s, max) => String(s || '').replace(EMOJI, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

exports.speakWish = onDocumentCreated({ document: 'wishes/{id}', memory: '256MiB', timeoutSeconds: 30 }, async event => {
  const snap = event.data;
  if (!snap) return;
  const w = snap.data();
  const text = clean(w.text, 200);
  if (!text) return;
  const name = clean(w.name, 60) || 'Một người';

  let audio = null;
  for (const voice of VOICES) {
    try {
      const [res] = await tts.synthesizeSpeech({
        input: { text: `${name} chúc: ${text}` },
        voice: { languageCode: 'vi-VN', name: voice },
        audioConfig: { audioEncoding: 'MP3', speakingRate: 0.95 }
      });
      audio = res.audioContent;
      break;
    } catch (err) {
      logger.warn(`voice ${voice} failed`, err.message);
    }
  }
  if (!audio) return;

  await admin.firestore().doc(`wishAudio/${event.params.id}`).set({
    mp3: Buffer.from(audio).toString('base64'),
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });
});

// a deleted wish takes its MP3 with it
exports.dropWishAudio = onDocumentDeleted('wishes/{id}', async event => {
  await admin.firestore().doc(`wishAudio/${event.params.id}`).delete().catch(() => {});
});
