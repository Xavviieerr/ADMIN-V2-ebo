export type WizardStepState =
  | "notStarted"
  | "inProgress"
  | "complete"
  | "error";

export type WizardStep<TStage extends string> = {
  stage: TStage;
  label: string;
  description?: string;
  state?: WizardStepState;
  issueCount?: number;
  locked?: boolean;
};

export type WizardBannerContent = {
  text: string;
  linkLabel: string;
  href: string;
};

export type WizardClearDraftConfig = {
  title: string;
  body: string;
  confirmLabel: string;
  triggerLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
};
