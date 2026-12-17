// OpenAPI documentation only: authentication and validation remain in existing middleware/controllers.
const schemaRef = name => ({ $ref: '#/components/schemas/' + name });
const json = schema => ({ 'application/json': { schema } });
const response = (description, schema) => ({ description, ...(schema ? { content: json(schema) } : {}) });
const error = description => response(description, schemaRef('Error'));
const security = [{ bearerAuth: [] }];
const requestBody = name => ({ required: true, content: json(schemaRef(name)) });
const protectedErrors = { 401: error('Invalid or missing JWT'), 500: error('Unexpected server error') };
const itemErrors = { 400: error('Invalid ID or request data'), 404: error('Medicine not found or not owned by this user'), ...protectedErrors };
const idParameter = { name: 'id', in: 'path', required: true, description: 'MongoDB ID of a medicine owned by the signed-in user', schema: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' } };
const medicineFields = {
  medicineName: { type: 'string', minLength: 1, maxLength: 100, example: 'Sample reminder' },
  dosage: { type: 'string', minLength: 1, maxLength: 80, example: 'Demo dosage' },
  date: { type: 'string', format: 'date', example: '2026-12-17' },
  time: { type: 'string', pattern: '^([01][0-9]|2[0-3]):[0-5][0-9]$', example: '09:00' },
  notes: { type: 'string', maxLength: 500, example: 'Fictional test entry' }
};
const credentials = {
  email: { type: 'string', format: 'email', maxLength: 254, example: 'sample-user@example.test' },
  password: { type: 'string', format: 'password', minLength: 8, description: 'At least 8 characters and at most 72 UTF-8 bytes. Use a unique fictional test password.', example: 'ExampleOnly!1234' }
};

export default {
  openapi: '3.0.3',
  info: {
    title: 'MediSafe REST API',
    version: '1.0.0',
    description: 'She Builds MERN capstone. Educational demo only: use fictional data, not actual health information. Sign in to obtain a JWT; each medicine belongs only to its authenticated owner.'
  },
  servers: [{ url: '/api', description: 'Current local or deployed API' }],
  tags: [{ name: 'Health' }, { name: 'Authentication' }, { name: 'Medicines' }],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      Error: { type: 'object', required: ['message'], properties: { message: { type: 'string' } } },
      RegisterInput: { type: 'object', required: ['name', 'email', 'password'], properties: { name: { type: 'string', minLength: 2, maxLength: 80, example: 'Sample User' }, ...credentials } },
      LoginInput: { type: 'object', required: ['email', 'password'], properties: credentials },
      Session: { type: 'object', required: ['token', 'user'], properties: {
        token: { type: 'string', description: 'Signed JWT. Copy this value into Authorize; never share an actual token.' },
        user: { type: 'object', required: ['id', 'name', 'email'], properties: { id: { type: 'string' }, name: { type: 'string' }, email: { type: 'string', format: 'email' } } }
      } },
      MedicineInput: { type: 'object', required: ['medicineName', 'dosage', 'date', 'time'], properties: medicineFields },
      Medicine: { type: 'object', required: ['_id', 'medicineName', 'dosage', 'date', 'time', 'notes', 'status'], properties: {
        _id: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' }, ...medicineFields,
        status: { type: 'string', enum: ['Pending', 'Taken'] }
      } }
    }
  },
  paths: {
    '/health': { get: { tags: ['Health'], summary: 'Check API availability', operationId: 'health', responses: { 200: response('API is healthy', { type: 'object', properties: { status: { type: 'string', example: 'ok' } } }) } } },
    '/auth/register': { post: { tags: ['Authentication'], summary: 'Register and receive a JWT', operationId: 'register', requestBody: requestBody('RegisterInput'), responses: { 201: response('Account created', schemaRef('Session')), 400: error('Invalid input'), 409: error('Email already registered'), 413: error('Request too large'), 500: error('Unexpected server error') } } },
    '/auth/login': { post: { tags: ['Authentication'], summary: 'Log in and receive a JWT', operationId: 'login', requestBody: requestBody('LoginInput'), responses: { 200: response('Signed in', schemaRef('Session')), 400: error('Malformed JSON'), 401: error('Invalid email or password'), 413: error('Request too large'), 500: error('Unexpected server error') } } },
    '/medicines': {
      get: { tags: ['Medicines'], summary: 'List own medicines', operationId: 'listMedicines', security, parameters: [{ name: 'date', in: 'query', required: false, description: 'Optional local calendar date', schema: { type: 'string', format: 'date' } }], responses: { 200: response('Owner-scoped list, sorted by date and time', { type: 'array', items: schemaRef('Medicine') }), 400: error('Invalid date filter'), ...protectedErrors } },
      post: { tags: ['Medicines'], summary: 'Create a pending medicine reminder', operationId: 'createMedicine', security, requestBody: requestBody('MedicineInput'), responses: { 201: response('Reminder created', schemaRef('Medicine')), 400: error('Invalid medicine data'), 413: error('Request too large'), ...protectedErrors } }
    },
    '/medicines/{id}': {
      parameters: [idParameter],
      get: { tags: ['Medicines'], summary: 'Get one own medicine', operationId: 'getMedicine', security, responses: { 200: response('Medicine found', schemaRef('Medicine')), ...itemErrors } },
      put: { tags: ['Medicines'], summary: 'Edit an own medicine; retain its status', operationId: 'updateMedicine', security, requestBody: requestBody('MedicineInput'), responses: { 200: response('Medicine updated', schemaRef('Medicine')), 413: error('Request too large'), ...itemErrors } },
      delete: { tags: ['Medicines'], summary: 'Delete an own medicine', operationId: 'deleteMedicine', security, responses: { 204: response('Medicine deleted'), ...itemErrors } }
    },
    '/medicines/{id}/taken': {
      parameters: [idParameter],
      patch: { tags: ['Medicines'], summary: 'Mark an own medicine Taken', operationId: 'markMedicineTaken', security, responses: { 200: response('Medicine marked Taken', schemaRef('Medicine')), ...itemErrors } }
    }
  }
};
