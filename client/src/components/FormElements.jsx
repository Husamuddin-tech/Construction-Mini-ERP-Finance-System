import { forwardRef } from 'react';

export const Input = forwardRef(({ 
  label, 
  type = 'text', 
  error, 
  required = false,
  className = '',
  ...props 
}, ref) => {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <input
        ref={ref}
        type={type}
        className={`input ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
});
Input.displayName = 'Input';

export const Textarea = forwardRef(({ 
  label, 
  error, 
  required = false,
  rows = 4,
  className = '',
  ...props 
}, ref) => {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        rows={rows}
        className={`input ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
});
Textarea.displayName = 'Textarea';

export const Select = forwardRef(({ 
  label, 
  options = [], 
  error, 
  required = false,
  placeholder = 'Select an option',
  className = '',
  ...props 
}, ref) => {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <select
        ref={ref}
        className={`input ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
});
Select.displayName = 'Select';

export const Checkbox = forwardRef(({ 
  label, 
  error,
  className = '',
  ...props 
}, ref) => {
  return (
    <div className={`flex items-center ${className}`}>
      <input
        ref={ref}
        type="checkbox"
        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
        {...props}
      />
      {label && (
        <label className="ml-2 text-sm text-gray-700">{label}</label>
      )}
      {error && <p className="ml-2 text-sm text-red-500">{error}</p>}
    </div>
  );
});
Checkbox.displayName = 'Checkbox';

export const Radio = forwardRef(({ 
  label, 
  options = [],
  name,
  value,
  onChange,
  error,
  className = '',
  ...props 
}, ref) => {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}
      <div className="space-y-2">
        {options.map((option) => (
          <div key={option.value} className="flex items-center">
            <input
              ref={ref}
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={onChange}
              className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              {...props}
            />
            <label className="ml-2 text-sm text-gray-700">{option.label}</label>
          </div>
        ))}
      </div>
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
});
Radio.displayName = 'Radio';

export const DatePicker = forwardRef(({ 
  label, 
  error, 
  required = false,
  className = '',
  ...props 
}, ref) => {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <input
        ref={ref}
        type="date"
        className={`input ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
});
DatePicker.displayName = 'DatePicker';

export const CurrencyInput = forwardRef(({ 
  label, 
  currency = 'USD',
  error, 
  required = false,
  className = '',
  ...props 
}, ref) => {
  const currencySymbols = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    SAR: 'ر.س'
  };

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
          {currencySymbols[currency] || '$'}
        </span>
        <input
          ref={ref}
          type="number"
          step="0.01"
          className={`input pl-8 ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
});
CurrencyInput.displayName = 'CurrencyInput';

export const FileUpload = forwardRef(({ 
  label, 
  accept,
  error, 
  required = false,
  className = '',
  onChange,
  ...props 
}, ref) => {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
        <input
          ref={ref}
          type="file"
          accept={accept}
          onChange={onChange}
          className="hidden"
          id="file-upload"
          {...props}
        />
        <label htmlFor="file-upload" className="cursor-pointer">
          <span className="text-blue-600 hover:text-blue-700">Upload a file</span>
          <span className="text-gray-500"> or drag and drop</span>
        </label>
        {accept && (
          <p className="mt-1 text-xs text-gray-500">{accept}</p>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
});
FileUpload.displayName = 'FileUpload';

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
