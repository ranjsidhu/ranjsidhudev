// Module scope keeps this file's mock names private.
export {};

type SendEmailModule = typeof import("@/app/api/utils/sendEmail");

const mockSend = jest.fn();
const mockClientConfig = jest.fn();

jest.mock("@aws-sdk/client-sesv2", () => ({
  SESv2Client: class {
    constructor(config: unknown) {
      mockClientConfig(config);
    }
    send = (command: unknown) => mockSend(command);
  },
  SendEmailCommand: class {
    constructor(public input: unknown) {}
  },
}));

const mockOidcCredentials = jest.fn();
const mockCredentialsProvider = jest.fn();
jest.mock("@vercel/oidc-aws-credentials-provider", () => ({
  awsCredentialsProvider: (init: unknown) => {
    mockCredentialsProvider(init);
    return mockOidcCredentials;
  },
}));

const mockLogger = { info: jest.fn(), warn: jest.fn(), error: jest.fn() };
jest.mock("@/lib/logger", () => ({
  __esModule: true,
  default: {
    info: (...args: unknown[]) => mockLogger.info(...args),
    warn: (...args: unknown[]) => mockLogger.warn(...args),
    error: (...args: unknown[]) => mockLogger.error(...args),
  },
}));

const TEST_ROLE_ARN = "arn:aws:iam::123456789012:role/test-role";

const ENV_KEYS = [
  "AWS_REGION",
  "AWS_ROLE_ARN",
  "SENDER_EMAIL",
  "ADMIN_DESTINATION_EMAIL",
] as const;
const savedEnv = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));

// Loads a fresh copy so the lazily cached SES client starts empty.
const loadSendEmail = () => {
  let mod: SendEmailModule | undefined;
  jest.isolateModules(() => {
    mod = require("@/app/api/utils/sendEmail");
  });
  return (mod as SendEmailModule).sendEmail;
};

beforeEach(() => {
  process.env.AWS_REGION = "eu-west-2";
  process.env.AWS_ROLE_ARN = TEST_ROLE_ARN;
  process.env.SENDER_EMAIL = "site@example.com";
  process.env.ADMIN_DESTINATION_EMAIL = "owner@example.com";
  mockSend.mockResolvedValue({ MessageId: "msg-1" });
});

afterAll(() => {
  for (const key of ENV_KEYS) {
    if (savedEnv[key] === undefined) delete process.env[key];
    else process.env[key] = savedEnv[key];
  }
});

describe("sendEmail", () => {
  it("sends the email to the owner with the visitor as reply-to", async () => {
    const sendEmail = loadSendEmail();
    const res = await sendEmail("visitor@example.com", "Subject", "<p>Hi</p>");

    expect(res).toEqual({ MessageId: "msg-1" });
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(mockSend.mock.calls[0][0].input).toEqual({
      FromEmailAddress: "site@example.com",
      Destination: { ToAddresses: ["owner@example.com"] },
      ReplyToAddresses: ["visitor@example.com"],
      FeedbackForwardingEmailAddress: "owner@example.com",
      Content: {
        Simple: {
          Subject: { Data: "Subject" },
          Body: { Html: { Data: "<p>Hi</p>" } },
        },
      },
    });
  });

  it("uses Vercel OIDC credentials when a role is set", async () => {
    await loadSendEmail()("visitor@example.com", "Subject", "<p>Hi</p>");

    // No audience: the role's trust policy expects Vercel's default one.
    expect(mockCredentialsProvider).toHaveBeenCalledWith({
      roleArn: TEST_ROLE_ARN,
    });
    expect(mockClientConfig).toHaveBeenCalledWith({
      region: "eu-west-2",
      credentials: mockOidcCredentials,
    });
    expect(mockLogger.info).toHaveBeenCalledWith(
      { credentials: "vercel-oidc" },
      "SES client initialized",
    );
  });

  it("creates the SES client once and reuses it", async () => {
    const sendEmail = loadSendEmail();
    await sendEmail("a@example.com", "S", "<p>1</p>");
    await sendEmail("b@example.com", "S", "<p>2</p>");
    expect(mockClientConfig).toHaveBeenCalledTimes(1);
    expect(mockSend).toHaveBeenCalledTimes(2);
  });

  it("uses the default credential chain when no role is set", async () => {
    delete process.env.AWS_ROLE_ARN;
    await loadSendEmail()("visitor@example.com", "Subject", "<p>Hi</p>");

    expect(mockCredentialsProvider).not.toHaveBeenCalled();
    expect(mockClientConfig).toHaveBeenCalledWith({ region: "eu-west-2" });
    expect(mockLogger.info).toHaveBeenCalledWith(
      { credentials: "default-chain" },
      "SES client initialized",
    );
    expect(mockSend).toHaveBeenCalledTimes(1);
  });

  it.each(["SENDER_EMAIL", "ADMIN_DESTINATION_EMAIL", "AWS_REGION"] as const)(
    "throws when %s is missing",
    async (key) => {
      delete process.env[key];
      await expect(
        loadSendEmail()("visitor@example.com", "Subject", "<p>Hi</p>"),
      ).rejects.toThrow(`${key} environment variable is required`);
      expect(mockSend).not.toHaveBeenCalled();
    },
  );

  it("propagates SES errors instead of swallowing them", async () => {
    mockSend.mockRejectedValue(new Error("MessageRejected"));
    await expect(
      loadSendEmail()("visitor@example.com", "Subject", "<p>Hi</p>"),
    ).rejects.toThrow("MessageRejected");
  });

  it("does not log the visitor's email address", async () => {
    await loadSendEmail()("visitor@example.com", "Subject", "<p>Hi</p>");
    const logged = JSON.stringify([
      mockLogger.info.mock.calls,
      mockLogger.warn.mock.calls,
      mockLogger.error.mock.calls,
    ]);
    expect(logged).not.toContain("visitor@example.com");
  });
});
