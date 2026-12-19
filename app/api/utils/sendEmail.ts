import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";
import { awsCredentialsProvider } from "@vercel/oidc-aws-credentials-provider";
import logger from "@/lib/logger";

// Lazy initialization of SES client
let client: SESv2Client | null = null;

const getSESClient = () => {
  if (!client) {
    const { AWS_REGION, AWS_ROLE_ARN } = process.env;

    // Validate required environment variables at runtime
    if (!AWS_REGION) {
      throw new Error("AWS_REGION environment variable is required");
    }

    // Short-lived role credentials through Vercel OIDC. Without a role, the
    // SDK's default credential chain is used, such as the ECS task role.
    client = new SESv2Client(
      AWS_ROLE_ARN
        ? {
            region: AWS_REGION,
            credentials: awsCredentialsProvider({ roleArn: AWS_ROLE_ARN }),
          }
        : { region: AWS_REGION },
    );
    logger.info(
      { credentials: AWS_ROLE_ARN ? "vercel-oidc" : "default-chain" },
      "SES client initialized",
    );
  }
  return client;
};

/**
 * Sends an HTML email to the site owner. Throws on misconfiguration or SES
 * failure so the caller can report the failure; it never fails silently.
 */
const sendEmail = async (replyTo: string, subject: string, html: string) => {
  const { SENDER_EMAIL, ADMIN_DESTINATION_EMAIL } = process.env;

  if (!SENDER_EMAIL) {
    throw new Error("SENDER_EMAIL environment variable is required");
  }
  if (!ADMIN_DESTINATION_EMAIL) {
    throw new Error("ADMIN_DESTINATION_EMAIL environment variable is required");
  }

  const command = new SendEmailCommand({
    FromEmailAddress: SENDER_EMAIL,
    Destination: {
      ToAddresses: [ADMIN_DESTINATION_EMAIL],
    },
    ReplyToAddresses: [replyTo],
    FeedbackForwardingEmailAddress: ADMIN_DESTINATION_EMAIL,
    Content: {
      Simple: {
        Subject: {
          Data: subject,
        },
        Body: {
          Html: {
            Data: html,
          },
        },
      },
    },
  });

  return getSESClient().send(command);
};

export { sendEmail };
