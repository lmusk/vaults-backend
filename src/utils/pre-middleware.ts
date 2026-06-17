import { createAudit } from '../services/audit.service';

export default (schema: any) => {
  schema.pre('validate', function (next: any) {
    let auditData = (global as any).auditData;
    auditData = {
      ...auditData,
      eventType: 'Write',
      changedFrom: 'Creating',
      changedTo: JSON.stringify(this)
    };
    createAudit(auditData);
    next();
  });

  schema.pre('findOneAndUpdate', async function (next: any) {
    let auditData = (global as any).auditData;
    const update = this.getUpdate();
    const docToUpdate = await this.model.findOne(this.getQuery());
    if (docToUpdate) {
      auditData = {
        ...auditData,
        eventType: 'Update',
        changedFrom: JSON.stringify(docToUpdate),
        changedTo: JSON.stringify(update)
      };
      createAudit(auditData);
      next();
    }
  });

  schema.pre('updateMany', async function (next: any) {
    let auditData = (global as any).auditData;
    const update = this.getUpdate();
    const docToUpdate = await this.model.findOne(this.getQuery());
    if (docToUpdate) {
      auditData = {
        ...auditData,
        eventType: 'Update',
        changedFrom: JSON.stringify(docToUpdate),
        changedTo: JSON.stringify(update)
      };
      createAudit(auditData);
      next();
    }
  });

  schema.pre('updateOne', async function (next: any) {
    let auditData = (global as any).auditData;
    const update = this.getUpdate();
    const docToUpdate = await this.model.findOne(this.getQuery());
    if (docToUpdate) {
      auditData = {
        ...auditData,
        eventType: 'Update',
        changedFrom: JSON.stringify(docToUpdate),
        changedTo: JSON.stringify(update)
      };
      createAudit(auditData);
      next();
    }
  });

  schema.pre('deleteMany', async function (next: any) {
    let auditData = (global as any).auditData;
    const query = this.getQuery();
    const from = await this.model.find(query);
    if (from) {
      auditData = {
        ...auditData,
        eventType: 'Delete',
        changedFrom: JSON.stringify(from),
        changedTo: 'Deleted'
      };
      createAudit(auditData);
    }
    next();
  });

  schema.pre('deleteOne', async function (next: any) {
    let auditData = (global as any).auditData;
    const _id = this.getQuery()['_id'];
    const data = await this.model.findById(_id);
    if (data) {
      auditData = {
        ...auditData,
        eventType: 'Delete',
        changedFrom: JSON.stringify(data),
        changedTo: 'Deleted'
      };
      createAudit(auditData);
      next();
    }
  });

  schema.pre('findOneAndDelete', async function (next: any) {
    let auditData = (global as any).auditData;
    const query = this.getQuery();
    const data = await this.model.findOne(query);
    if (data) {
      auditData = {
        ...auditData,
        eventType: 'Delete',
        changedFrom: JSON.stringify(data),
        changedTo: 'Deleted'
      };
      createAudit(auditData);
      next();
    }
  });

  return schema;
};
