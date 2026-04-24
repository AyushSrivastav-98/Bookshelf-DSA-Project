import AuthForm from "./partials/AuthForm";

function SignupPage({ onSignup }) {
  return (
    <AuthForm
      mode="signup"
      title="Create your BookShelf account"
      subtitle="Create a student account so your reviews, saved books, and recommendations stay linked to you."
      submitLabel="Create account"
      onSubmitAuth={onSignup}
    />
  );
}

export default SignupPage;
