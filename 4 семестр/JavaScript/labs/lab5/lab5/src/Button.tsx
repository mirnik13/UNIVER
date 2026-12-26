interface ButtonProps {
  name: string;
  callback: () => void;
  disabled?: boolean;
}

export default function Button({ name, callback, disabled }: ButtonProps) {
  return (
    <button onClick={callback} disabled={disabled} className="btn">
      {name}
    </button>
  );
}
