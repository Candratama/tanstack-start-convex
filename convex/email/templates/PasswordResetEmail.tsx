import {
  Container,
  Head,
  Heading,
  Html,
  Link,
  Section,
  Tailwind,
  Text,
  Button,
} from "@react-email/components";

export function PasswordResetEmail({
  resetUrl,
  expires,
}: {
  resetUrl: string;
  expires: Date;
}) {
  return (
    <Html>
      <Tailwind>
        <Head />
        <Container className="container px-20 font-sans">
          <Heading className="text-xl font-bold mb-4">
            Reset Your Password
          </Heading>
          <Text className="text-sm">
            We received a request to reset your password. Click the button below
            to create a new password.
          </Text>
          <Section className="text-center my-8">
            <Button
              href={resetUrl}
              className="bg-blue-600 text-white px-6 py-3 rounded-md font-semibold"
            >
              Reset Password
            </Button>
          </Section>
          <Text className="text-sm text-gray-600">
            Or copy and paste this link into your browser:
          </Text>
          <Link href={resetUrl} className="text-blue-600 text-sm break-all">
            {resetUrl}
          </Link>
          <Text className="text-sm text-gray-600 mt-4">
            This link will expire in{" "}
            {Math.floor((+expires - Date.now()) / (60 * 1000))} minutes.
          </Text>
          <Text className="text-sm text-gray-600 mt-4">
            If you didn't request a password reset, you can safely ignore this
            email.
          </Text>
        </Container>
      </Tailwind>
    </Html>
  );
}
