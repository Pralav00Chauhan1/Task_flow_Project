import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import User from '../src/models/User.js';
import generateToken from '../src/utils/generateToken.js';
import {
  registerUser,
  loginUser,
  getMe,
  logoutUser,
  updateProfile,
  changePassword,
} from '../src/controllers/authController.js';
import { protect } from '../src/middleware/authMiddleware.js';

const createMockRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
};

describe('TaskFlow Authentication System', () => {
  const originalFindOne = User.findOne;
  const originalCreate = User.create;
  const originalFindById = User.findById;
  const usersStore = new Map();

  beforeEach(() => {
    process.env.JWT_SECRET = 'test_jwt_secret_for_unit_suite';
    process.env.JWT_EXPIRES_IN = '1h';
    usersStore.clear();

    User.findOne = ({ email }) => {
      const record = usersStore.get(email) || null;
      const chainable = {
        select() {
          return Promise.resolve(record);
        },
        then(resolve, reject) {
          return Promise.resolve(record).then(resolve, reject);
        },
      };
      return chainable;
    };

    User.create = async ({ name, email, password }) => {
      let currentHash = await bcrypt.hash(password, 10);
      const userObj = {
        _id: `user_${usersStore.size + 1}`,
        name,
        email,
        get password() {
          return currentHash;
        },
        set password(nextPlain) {
          currentHash = bcrypt.hashSync(nextPlain, 10);
        },
        role: 'member',
        jobTitle: '',
        bio: '',
        preferences: {
          emailDigest: true,
          dueReminders: true,
          defaultView: 'list',
          defaultPriority: 'Medium',
        },
        createdAt: new Date().toISOString(),
        matchPassword: (entered) => bcrypt.compare(entered, currentHash),
        async save() {
          usersStore.set(this.email, this);
          return this;
        },
      };
      usersStore.set(email, userObj);
      return userObj;
    };

    User.findById = (id) => {
      const found = [...usersStore.values()].find((u) => u._id === id) || null;
      return {
        select(fields) {
          if (!found) return Promise.resolve(null);
          if (fields === '-password') {
            const { password: _omitted, ...safeUser } = found;
            return Promise.resolve(safeUser);
          }
          return Promise.resolve(found);
        },
        then(resolve, reject) {
          return Promise.resolve(found).then(resolve, reject);
        },
      };
    };
  });

  afterEach(() => {
    User.findOne = originalFindOne;
    User.create = originalCreate;
    User.findById = originalFindById;
  });

  it('registers a new user, hashes password, and returns a JWT', async () => {
    const req = {
      body: {
        name: 'Alice Tester',
        email: 'Alice@Example.com',
        password: 'password123',
      },
    };
    const res = createMockRes();
    let capturedError = null;

    await registerUser(req, res, (err) => {
      capturedError = err;
    });

    assert.equal(capturedError, null);
    assert.equal(res.statusCode, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, 'alice@example.com');
    assert.equal(res.body.user.password, undefined);

    const stored = usersStore.get('alice@example.com');
    assert.notEqual(stored.password, 'password123');
    assert.equal(await bcrypt.compare('password123', stored.password), true);
  });

  it('rejects duplicate registration with 409', async () => {
    await User.create({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'password123',
    });

    const req = {
      body: {
        name: 'Alice Two',
        email: 'alice@example.com',
        password: 'password123',
      },
    };
    const res = createMockRes();
    let capturedError = null;

    await registerUser(req, res, (err) => {
      capturedError = err;
    });

    assert.equal(res.statusCode, 409);
    assert.match(capturedError.message, /already exists/i);
  });

  it('logs in an existing user with valid credentials and rejects invalid ones', async () => {
    await User.create({
      name: 'Bob Builder',
      email: 'bob@example.com',
      password: 'secret123',
    });

    const goodReq = { body: { email: 'bob@example.com', password: 'secret123' } };
    const goodRes = createMockRes();
    await loginUser(goodReq, goodRes, (err) => assert.ifError(err));

    assert.equal(goodRes.statusCode, 200);
    assert.equal(goodRes.body.success, true);
    assert.ok(goodRes.body.token);
    assert.equal(goodRes.body.user.email, 'bob@example.com');

    const badReq = { body: { email: 'bob@example.com', password: 'wrong' } };
    const badRes = createMockRes();
    let badErr = null;
    await loginUser(badReq, badRes, (err) => {
      badErr = err;
    });

    assert.equal(badRes.statusCode, 401);
    assert.match(badErr.message, /invalid email or password/i);
  });

  it('protects /api/auth/me against missing/invalid tokens and allows valid JWT', async () => {
    const user = await User.create({
      name: 'Carol Dev',
      email: 'carol@example.com',
      password: 'password123',
    });
    const token = generateToken(user._id);

    // Missing token
    const noTokenRes = createMockRes();
    let noTokenErr = null;
    await protect({ headers: {} }, noTokenRes, (err) => {
      noTokenErr = err;
    });
    assert.equal(noTokenRes.statusCode, 401);
    assert.match(noTokenErr.message, /missing/i);

    // Invalid token
    const badTokenRes = createMockRes();
    let badTokenErr = null;
    await protect(
      { headers: { authorization: 'Bearer invalid.jwt.token' } },
      badTokenRes,
      (err) => {
        badTokenErr = err;
      }
    );
    assert.equal(badTokenRes.statusCode, 401);
    assert.match(badTokenErr.message, /invalid or expired/i);

    // Valid token -> attaches req.user -> getMe returns only that user
    const validReq = { headers: { authorization: `Bearer ${token}` } };
    const validRes = createMockRes();
    let nextCalled = false;
    await protect(validReq, validRes, (err) => {
      assert.ifError(err);
      nextCalled = true;
    });
    assert.equal(nextCalled, true);
    assert.equal(validReq.user.email, 'carol@example.com');
    assert.equal(validReq.user.password, undefined);

    const meRes = createMockRes();
    await getMe(validReq, meRes);
    assert.equal(meRes.statusCode, 200);
    assert.equal(meRes.body.user.email, 'carol@example.com');

    const logoutRes = createMockRes();
    await logoutUser(validReq, logoutRes);
    assert.equal(logoutRes.statusCode, 200);
    assert.equal(logoutRes.body.success, true);
  });

  it('updates profile/preferences and changes password securely', async () => {
    const user = await User.create({
      name: 'Dana User',
      email: 'dana@example.com',
      password: 'oldpassword',
    });

    const profRes = createMockRes();
    await updateProfile(
      {
        user: { _id: user._id },
        body: {
          name: 'Dana Updated',
          jobTitle: 'Engineering Manager',
          preferences: { defaultView: 'grid', defaultPriority: 'High' },
        },
      },
      profRes,
      (err) => assert.ifError(err)
    );

    assert.equal(profRes.statusCode, 200);
    assert.equal(profRes.body.user.name, 'Dana Updated');
    assert.equal(profRes.body.user.jobTitle, 'Engineering Manager');
    assert.equal(profRes.body.user.preferences.defaultView, 'grid');
    assert.equal(profRes.body.user.preferences.defaultPriority, 'High');

    // Rejects wrong current password
    const wrongPassRes = createMockRes();
    let wrongPassErr = null;
    await changePassword(
      {
        user: { _id: user._id },
        body: { currentPassword: 'wrong', newPassword: 'newpassword123' },
      },
      wrongPassRes,
      (err) => {
        wrongPassErr = err;
      }
    );
    assert.equal(wrongPassRes.statusCode, 401);
    assert.match(wrongPassErr.message, /incorrect/i);

    // Accepts correct current password and updates hash
    const goodPassRes = createMockRes();
    await changePassword(
      {
        user: { _id: user._id },
        body: {
          currentPassword: 'oldpassword',
          newPassword: 'newpassword123',
        },
      },
      goodPassRes,
      (err) => assert.ifError(err)
    );
    assert.equal(goodPassRes.statusCode, 200);
    assert.equal(await user.matchPassword('newpassword123'), true);
  });
});
