// public/components/AuthForms.jsx
function AuthForms({ onRegister, onLogin, regMsg, loginMsg }) {
  return (
    <>
      <h2>Register</h2>
      <form onSubmit={onRegister}>
        <input name="user" placeholder="Username" required />
        <input name="pass" type="password" placeholder="Password" required />
        <button>Register</button>
      </form>
      {regMsg && <p>{regMsg}</p>}

      <h2>Login</h2>
      <form onSubmit={onLogin}>
        <input name="user" placeholder="Username" required />
        <input name="pass" type="password" placeholder="Password" required />
        <button>Login</button>
      </form>
      {loginMsg && <p>{loginMsg}</p>}
    </>
  );
}
