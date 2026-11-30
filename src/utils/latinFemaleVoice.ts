const MALE_OR_ROBOTIC_VOICE_REGEX =
  /\b(pablo|raul|jorge|diego|carlos|miguel|alvaro|alonso|tomas|enrique|mateo|andres|pedro|juan|luis|david|alejandro|antonio|sergio|lorenzo|enrico|emilio|fernando|rodrigo|eddy|reed|rocko|grandpa|espeak|festival|mbrola|male|hombre|varon|man)\b/i;

const VERIFIED_FEMALE_VOICE_REGEX =
  /\b(sabina|paulina|sofia|monica|camila|luisa|valeria|salome|ximena|dalia|paloma|daniela|jimena|elena|carmen|maria|andrea|catalina|laura|lucia|isabella|patricia|paola|fernanda|gabriela|helena|elvira|conchita|penelope|lupe|mia|female|mujer|femenin|woman)\b|google español de estados unidos|google us spanish/i;

const LATIN_SPANISH_LANG_REGEX =
  /^es[-_](co|mx|419|us|pe|cl|ar|ve|ec|cr|pa|do|gt|hn|ni|pr|py|sv|uy)\b/i;

export function pickLatinFemaleVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | undefined {
  if (!voices.length) return undefined;

  const isExcludedMale = (v: SpeechSynthesisVoice) =>
    MALE_OR_ROBOTIC_VOICE_REGEX.test(v.name);

  // 1. Verified Latin American Spanish female voice (including Sabina, Paulina, Salomé, Dalia, Google español de Estados Unidos, etc.)
  const exactLatinFemale = voices.find(
    (v) =>
      LATIN_SPANISH_LANG_REGEX.test(v.lang) &&
      VERIFIED_FEMALE_VOICE_REGEX.test(v.name) &&
      !isExcludedMale(v)
  );
  if (exactLatinFemale) return exactLatinFemale;

  // 2. Verified Spanish female voice (when OS only provides a named female Spanish voice, never male)
  const verifiedSpanishFemale = voices.find(
    (v) =>
      /^es\b/i.test(v.lang) &&
      VERIFIED_FEMALE_VOICE_REGEX.test(v.name) &&
      !isExcludedMale(v)
  );
  if (verifiedSpanishFemale) return verifiedSpanishFemale;

  // 3. Do NOT fall back to unverified/unknown browser voices because Linux/Windows/Android defaults are frequently male.
  return undefined;
}

export async function getAvailableVoicesAsync(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const immediate = window.speechSynthesis.getVoices();
  if (immediate.length > 0) return immediate;

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', finish);
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', finish);
    setTimeout(finish, 350);
  });
}

export async function speakLatinFemaleFallback(params: {
  script: string;
  pitch?: number;
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    params.onError?.();
    return;
  }

  window.speechSynthesis.cancel();
  const voices = await getAvailableVoicesAsync();
  const latinFemale = pickLatinFemaleVoice(voices);

  // Strictly refuse to speak if no verified female Spanish voice is installed (prevents male voice ever playing)
  if (!latinFemale) {
    params.onError?.();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(params.script);
  utterance.voice = latinFemale;
  utterance.lang = latinFemale.lang;
  utterance.rate = params.rate ?? 0.98;
  utterance.pitch = params.pitch ?? 1.08;

  utterance.onstart = () => params.onStart?.();
  utterance.onend = () => params.onEnd?.();
  utterance.onerror = () => params.onError?.();

  window.speechSynthesis.speak(utterance);
}
