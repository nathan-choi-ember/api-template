// Cross-cutting domain types shared by more than one operation. Most types
// belong next to the operation or action that owns them (see `UserProfile` in
// operations/getUserProfile). Lift a type here only once a second operation
// needs it — don't pre-model a data layer up front.
export {}
