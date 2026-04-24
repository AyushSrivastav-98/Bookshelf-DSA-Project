import AuthForm from "./partials/AuthForm";

function LoginPage({ onLogin }) {
  return (
    <AuthForm
      mode="login"
      title="Welcome back to BookShelf"
      subtitle="Log in with your student ID and password to manage your shelf, reviews, and recommendations."
      submitLabel="Log in"
      onSubmitAuth={onLogin}
    />
  );
}

export default LoginPage;
