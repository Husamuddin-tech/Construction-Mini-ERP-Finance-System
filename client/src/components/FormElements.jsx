import { forwardRef } from 'react';

const baseInput =
  "w-full px-3 py-2 rounded-lg bg-[#020617] border border-gray-700 text-gray-200 text-sm " +
  "focus:outline-none focus:ring-2 focus:ring-blue-500 transition";

const labelStyle = "block text-xs text-gray-400 mb-1";


// 🔹 Input
export const Input = forwardRef(({ label, error, required, className = '', ...props }, ref) => (
  <div className={className}>
    {label && (
      <label className={labelStyle}>
        {label} {required && <span className="text-red-400">*</span>}
      </label>
    )}
    <input
      ref={ref}
      className={`${baseInput} ${error ? 'border-red-500 focus:ring-red-500' : ''}`}
      {...props}
    />
    {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
  </div>
));


// 🔹 Textarea
export const Textarea = forwardRef(({ label, error, rows = 4, className = '', ...props }, ref) => (
  <div className={className}>
    {label && <label className={labelStyle}>{label}</label>}
    <textarea
      ref={ref}
      rows={rows}
      className={`${baseInput} ${error ? 'border-red-500 focus:ring-red-500' : ''}`}
      {...props}
    />
    {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
  </div>
));


// 🔹 Select
export const Select = forwardRef(({ label, options = [], error, className = '', ...props }, ref) => (
  <div className={className}>
    {label && <label className={labelStyle}>{label}</label>}
    <select
      ref={ref}
      className={`${baseInput} ${error ? 'border-red-500 focus:ring-red-500' : ''}`}
      {...props}
    >
      <option value="">Select option</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
    {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
  </div>
));


// 🔹 Checkbox
export const Checkbox = forwardRef(({ label, className = '', ...props }, ref) => (
  <label className={`flex items-center gap-2 text-sm text-gray-300 ${className}`}>
    <input
      ref={ref}
      type="checkbox"
      className="w-4 h-4 bg-gray-800 border-gray-600 rounded focus:ring-blue-500"
      {...props}
    />
    {label}
  </label>
));


// 🔹 Radio
export const Radio = forwardRef(({ label, options = [], name, value, onChange }, ref) => (
  <div>
    {label && <p className={labelStyle}>{label}</p>}
    <div className="space-y-2">
      {options.map((o) => (
        <label key={o.value} className="flex items-center gap-2 text-sm text-gray-300">
          <input
            ref={ref}
            type="radio"
            name={name}
            value={o.value}
            checked={value === o.value}
            onChange={onChange}
            className="w-4 h-4 bg-gray-800 border-gray-600 focus:ring-blue-500"
          />
          {o.label}
        </label>
      ))}
    </div>
  </div>
));


// 🔹 Date Picker
export const DatePicker = forwardRef(({ label, error, className = '', ...props }, ref) => (
  <div className={className}>
    {label && <label className={labelStyle}>{label}</label>}
    <input
      ref={ref}
      type="date"
      className={`${baseInput} ${error ? 'border-red-500 focus:ring-red-500' : ''}`}
      {...props}
    />
    {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
  </div>
));


// 🔹 Currency Input
export const CurrencyInput = forwardRef(({ label, currency = 'USD', error, ...props }, ref) => {
  const symbols = { USD: '$', EUR: '€', GBP: '£', INR: '₹' };

  return (
    <div>
      {label && <label className={labelStyle}>{label}</label>}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          {symbols[currency] || '$'}
        </span>
        <input
          ref={ref}
          type="number"
          step="0.01"
          className={`${baseInput} pl-8 ${error ? 'border-red-500' : ''}`}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  );
});


// 🔹 File Upload
export const FileUpload = forwardRef(({ label, accept, onChange }, ref) => (
  <div>
    {label && <label className={labelStyle}>{label}</label>}
    <label className="block border-2 border-dashed border-gray-700 rounded-xl p-6 text-center cursor-pointer hover:border-blue-500 transition">
      <input
        ref={ref}
        type="file"
        accept={accept}
        onChange={onChange}
        className="hidden"
      />
      <p className="text-sm text-gray-300">Click to upload</p>
      <p className="text-xs text-gray-500 mt-1">{accept}</p>
    </label>
  </div>
));


export default {
  Input,
  Textarea,
  Select,
  Checkbox,
  Radio,
  DatePicker,
  CurrencyInput,
  FileUpload
};