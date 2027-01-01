// A form's outcome, under its fields: why it wasn't saved, with the reference to quote, or what was saved
export default function FormStatus({ status }) {
  if (status.kind === 'error') {
    return (
      <p className="form-message form-error" role="alert">
        Not saved. {status.message}
        {status.reference ? (
          <>
            {' '}
            (reference <code>{status.reference}</code>)
          </>
        ) : null}
      </p>
    );
  }
  if (status.kind === 'saved') {
    return (
      <p className="form-message" role="status">
        {status.message}
      </p>
    );
  }
  return null;
}
