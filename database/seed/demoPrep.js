// FINAL-05 insert-only demo data preparation (docs/final-delivery/demo-data-preparation.md).
// RED stub: the behaviour is not implemented yet; the tests in server/tests/final05-demo-prep.test.js
// fail on these calls until the implementation commit replaces them.
export class DemoPrepConflictError extends Error {
  constructor(conflicts) {
    super(`Demo preparation stopped: ${conflicts.map(item => item.code).join(', ')}`);
    this.name = 'DemoPrepConflictError';
    this.conflicts = conflicts;
  }
}

const notImplemented = () => { throw new Error('demo preparation is not implemented'); };
export const planDemoPrep = async () => notImplemented();
export const applyDemoPrep = async () => notImplemented();
export const verifyDemoPrep = async () => notImplemented();
