export const CLASSES_LIST_PATH = "/classes";
export const CLASSES_LIST_LIMIT = 10;

export const CLASS_APPLICATION_STATUSES = [
  "applied",
  "contacted",
  "placement_test_done",
  "matched",
  "trial_done",
  "enrolled",
  "declined",
  "cancelled",
] as const;

export type ClassApplicationStatus = (typeof CLASS_APPLICATION_STATUSES)[number];

export const CLASS_STATUS_LABEL_KEYS: Record<ClassApplicationStatus, string> = {
  applied: "classes.statuses.applied",
  contacted: "classes.statuses.contacted",
  placement_test_done: "classes.statuses.placementTestDone",
  matched: "classes.statuses.matched",
  trial_done: "classes.statuses.trialDone",
  enrolled: "classes.statuses.enrolled",
  declined: "classes.statuses.declined",
  cancelled: "classes.statuses.cancelled",
};

export const CLASS_OPTION_LABEL_KEYS = {
  whoFor: {
    myself: "classes.options.whoFor.myself",
    my_child: "classes.options.whoFor.myChild",
    my_family: "classes.options.whoFor.myFamily",
    my_partner: "classes.options.whoFor.myPartner",
  },
  urhoboLevel: {
    none: "classes.options.urhoboLevel.none",
    understand_only: "classes.options.urhoboLevel.understandOnly",
    speak_a_little: "classes.options.urhoboLevel.speakALittle",
    conversation: "classes.options.urhoboLevel.conversation",
    fluency_proverbs: "classes.options.urhoboLevel.fluencyProverbs",
  },
  goals: {
    speak_with_family: "classes.options.goals.speakWithFamily",
    teach_kids: "classes.options.goals.teachKids",
    work_culture: "classes.options.goals.workCulture",
    prepare_wedding: "classes.options.goals.prepareWedding",
  },
  dialect: {
    unknown: "classes.options.dialect.unknown",
    ughelli: "classes.options.dialect.ughelli",
    warri: "classes.options.dialect.warri",
    uvwie: "classes.options.dialect.uvwie",
    okpe: "classes.options.dialect.okpe",
    udu: "classes.options.dialect.udu",
    agbarho: "classes.options.dialect.agbarho",
    sapele: "classes.options.dialect.sapele",
    abraka: "classes.options.dialect.abraka",
    other: "classes.options.dialect.other",
  },
  preferredSessionTime: {
    morning_wat: "classes.options.preferredSessionTime.morningWat",
    afternoon_wat: "classes.options.preferredSessionTime.afternoonWat",
    evening_wat: "classes.options.preferredSessionTime.eveningWat",
    weekend_only: "classes.options.preferredSessionTime.weekendOnly",
  },
  packageInterest: {
    not_sure: "classes.options.packageInterest.notSure",
    starter: "classes.options.packageInterest.starter",
    standard: "classes.options.packageInterest.standard",
    intensive_family: "classes.options.packageInterest.intensiveFamily",
  },
  coachStyle: {
    structured: "classes.options.coachStyle.structured",
    patient: "classes.options.coachStyle.patient",
    interactive: "classes.options.coachStyle.interactive",
  },
} as const;

export type ClassOptionCategory = keyof typeof CLASS_OPTION_LABEL_KEYS;

export function isClassApplicationStatus(
  value: string,
): value is ClassApplicationStatus {
  return (CLASS_APPLICATION_STATUSES as readonly string[]).includes(value);
}

export function classApplicationDetailHref(id: string): string {
  return `${CLASSES_LIST_PATH}/${id}`;
}
