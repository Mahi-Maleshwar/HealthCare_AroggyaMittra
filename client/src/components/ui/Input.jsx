const Input = ({
  label,
  type = "text",
  value,
  onChange,
  disabled = false,
}) => {
  return (
    <div className="flex flex-col">
      <label className="text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`border rounded px-3 py-2 text-sm
          ${disabled ? "bg-gray-100 cursor-not-allowed" : "bg-white"}
        `}
      />
    </div>
  );
};

export default Input;
