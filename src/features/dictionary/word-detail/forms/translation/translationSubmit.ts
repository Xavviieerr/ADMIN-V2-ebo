import { runDictionaryMutation } from "@/features/dictionary/lib/run-dictionary-mutation";
import type { TranslationFormInitial } from "./useTranslationForm";

type TranslationMutationTrigger = (args: {
  wordId: string;
  translationData: unknown;
}) => { unwrap: () => Promise<unknown> };

const cleanList = (values?: string[]) =>
  (values ?? []).map((value) => value?.trim() ?? "").filter(Boolean);

// The API stores whatever it is given, so empty example rows and blank array
// entries were being saved as real data (and could make a translation look
// empty). Mirror the older flow and strip them before submitting.
function toTranslationPayload(
  form: TranslationFormInitial,
  type: "add" | "edit",
) {
  const payload: Record<string, unknown> = {
    ota: form.ota.trim(),
    ekerota: cleanList(form.ekerota),
    oto: form.oto.trim(),
    idje: (form.idje ?? [])
      .map((example) => ({
        sentence: example.sentence?.trim() ?? "",
        audioUrl: example.audioUrl ?? "",
      }))
      .filter((example) => example.sentence.length > 0),
    upho: form.upho.trim(),
    okpo: (form.okpo ?? [])
      .map((synonym) => ({
        ota: synonym.ota?.trim() ?? "",
        egba: synonym.egba?.trim() ?? "",
      }))
      .filter((synonym) => synonym.ota.length > 0)
      .map((synonym) => ({
        ota: synonym.ota,
        ...(synonym.egba ? { egba: synonym.egba } : {}),
      })),
    orhan: cleanList(form.orhan),
    ibuebu: cleanList(form.ibuebu),
    ekaeruo: cleanList(form.ekaeruo),
    uphoesio: form.uphoesio.trim(),
    odeUfue: cleanList(form.odeUfue),
    languageType: form.languageType,
  };

  if (form.kere != null) payload.kere = form.kere;

  if (type === "edit") {
    if (form.translationIndex != null) payload.translationIndex = form.translationIndex;
    if (form.translationId) payload.translationId = form.translationId;
  }

  return payload;
}

export async function submitTranslationForm({
  type,
  id,
  form,
  createTranslation,
  updateTranslation,
  onClose,
  router,
  t,
}: {
  type: "add" | "edit";
  id: string;
  form: TranslationFormInitial;
  createTranslation: TranslationMutationTrigger;
  updateTranslation: TranslationMutationTrigger;
  onClose: () => void;
  router: { refresh: () => void };
  t: (key: string, fallback: string) => string;
}) {
  const payload = toTranslationPayload(form, type);

  if (type == "edit") {
    await runDictionaryMutation({
      run: () =>
        updateTranslation({ wordId: id, translationData: payload }).unwrap(),
      successMessage: t("common.dictionary.translationEdited", "Word translation edited successfully!"),
      errorMessage: t("common.dictionary.failedToEditTranslation", "Failed to edit translation"),
      onSuccess: () => {
        onClose();
        router.refresh();
      },
    });
    return;
  }

  await runDictionaryMutation({
    run: () => createTranslation({ wordId: id, translationData: payload }).unwrap(),
    successMessage: t("common.dictionary.translationAdded", "Word translation added successfully!"),
    errorMessage: t("common.dictionary.failedToAddTranslation", "Failed to add translation"),
    onSuccess: () => {
      onClose();
      router.refresh();
    },
  });
}
