import { motion, AnimatePresence } from 'framer-motion';

interface FooterProps {
  status: string;
}

export default function Footer({ status }: FooterProps) {
  return (
    <footer className="bg-gray-900 border-t border-gray-800 px-6 py-3">
      <AnimatePresence mode="wait">
        <motion.div
          key={status}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.2 }}
          className="flex items-center gap-2"
        >
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          <p className="text-sm text-gray-400">{status}</p>
        </motion.div>
      </AnimatePresence>
    </footer>
  );
}
