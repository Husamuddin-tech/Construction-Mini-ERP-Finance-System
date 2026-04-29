import { FiX } from 'react-icons/fi';

export const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">

      {/* 🔥 Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* 💎 Modal */}
      <div
        className={`relative w-full ${sizeClasses[size]} 
        bg-[#020617]/90 backdrop-blur-xl
        border border-gray-800 rounded-2xl shadow-2xl
        animate-fadeIn`}
      >

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
          <h3 className="text-sm font-semibold text-white">{title}</h3>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition"
          >
            <FiX />
          </button>
        </div>

        {/* Content */}
        <div className="px-5 py-4 text-gray-300">
          {children}
        </div>

      </div>
    </div>
  );
};


// 🔥 Confirm Dialog
export const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  type = 'danger'
}) => {

  const buttonStyles = {
    danger: 'bg-red-600 hover:bg-red-700',
    warning: 'bg-yellow-600 hover:bg-yellow-700',
    primary: 'bg-blue-600 hover:bg-blue-700'
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">

      <p className="text-sm text-gray-400 mb-6">{message}</p>

      <div className="flex justify-end gap-3">
        <button
          onClick={onClose}
          className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 text-sm"
        >
          Cancel
        </button>

        <button
          onClick={onConfirm}
          className={`px-4 py-2 rounded-lg text-white text-sm ${buttonStyles[type]}`}
        >
          {confirmText}
        </button>
      </div>

    </Modal>
  );
};


// 🔥 Form Modal
export const FormModal = ({
  isOpen,
  onClose,
  title,
  children,
  onSubmit,
  submitText = 'Save',
  loading = false
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="lg">

      <form onSubmit={onSubmit}>

        {children}

        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-800">

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 text-sm"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Saving...
              </span>
            ) : submitText}
          </button>

        </div>

      </form>

    </Modal>
  );
};

export default Modal;