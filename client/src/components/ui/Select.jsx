const Select = ({ label, value, onChange, children }) => {
  return (
    <div className="flex flex-col">
      <label className="text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>

<select value={value} onChange={onChange} className="border p-2 rounded">
  {children}
</select>    </div>
  );
};

export default Select;
