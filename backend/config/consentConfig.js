// Central place for the organization/application identifiers that must be
// stamped onto every ConsentRecord (organizationId, applicationId). Reads
// from env vars so they can be overridden per environment without touching
// code; falls back to the PRD-specified defaults when unset.
const ORGANIZATION_ID = process.env.ORGANIZATION_ID || "org_xyz_001";
const APPLICATION_ID = process.env.APPLICATION_ID || "app_xyz_web_001";

module.exports = { ORGANIZATION_ID, APPLICATION_ID };
