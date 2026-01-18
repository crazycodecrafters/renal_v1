export type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  requestResourceData?: any;
};

export class FirestorePermissionError extends Error {
  private context: SecurityRuleContext;

  constructor(context: SecurityRuleContext) {
    const message = `Firestore Permission Denied: You do not have permission to ${context.operation} on '${context.path}'.`;
    super(message);
    this.name = 'FirestorePermissionError';
    this.context = context;
  }

  public toContextObject() {
    return this.context;
  }
}
