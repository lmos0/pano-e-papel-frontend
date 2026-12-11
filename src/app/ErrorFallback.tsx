/** Generic error screen: no technical details, one way forward. */
export function ErrorFallback() {
  return (
    <div className="erro-geral" role="alert">
      <p>Algo deu errado ao abrir esta página.</p>
      <button
        type="button"
        className="btn btn-primario"
        onClick={() => {
          window.location.reload();
        }}
      >
        Tentar de novo
      </button>
    </div>
  );
}
