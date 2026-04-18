import { motion } from 'framer-motion';
import { Upload, Cpu, BarChart3, FileCheck, ScanLine, Layers, Zap, ArrowRight } from 'lucide-react';

const steps = [
  { icon: Upload, title: '1. Upload X-Ray', desc: 'Drag and drop or browse to upload your chest X-ray image. We accept common formats like JPEG, PNG, and BMP.', detail: 'The image is resized to 224×224 pixels to match the input dimensions expected by our CNN model.' },
  { icon: ScanLine, title: '2. Image Preprocessing', desc: 'The uploaded image is converted to RGB format and normalized before being fed into the neural network.', detail: 'We apply standard transforms: resize → tensor conversion → channel normalization, ensuring consistent input quality.' },
  { icon: Layers, title: '3. CNN Feature Extraction', desc: 'Our 9-layer custom CNN extracts hierarchical features from the X-ray — from edges and textures to complex lung patterns.', detail: 'Each convolutional block uses Conv2D → ReLU → BatchNorm, with MaxPool layers reducing spatial dimensions progressively.' },
  { icon: Cpu, title: '4. AI Classification', desc: 'The extracted features pass through a Global Average Pooling layer and a final convolution layer that outputs two class scores.', detail: 'A sigmoid activation function produces probabilities for each class: Normal (0) and Pneumonia (1).' },
  { icon: BarChart3, title: '5. Result Generation', desc: 'The model picks the class with the highest probability and returns the diagnosis along with confidence metrics.', detail: 'The argmax operation selects the predicted class, and the result is sent back to your browser in real time.' },
  { icon: FileCheck, title: '6. Display Results', desc: 'Your diagnosis is displayed instantly with a clear visual indicator — green for Normal, red for Pneumonia detection.', detail: 'Results include prediction label, class index, and model information for full transparency.' },
];

const techStack = [
  { name: 'PyTorch', desc: 'Deep learning framework for building and training the custom CNN model', icon: Zap },
  { name: 'FastAPI', desc: 'High-performance Python web framework serving the prediction API endpoint', icon: Zap },
  { name: 'React', desc: 'Modern frontend library powering this interactive user interface', icon: Zap },
  { name: 'Torchvision', desc: 'Image transformation utilities for preprocessing X-ray inputs', icon: Zap },
];

export default function HowItWorksPage() {
  return (
    <div className="relative z-10 min-h-screen pt-28 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <span className="text-xs text-teal-400 font-medium uppercase tracking-widest">Process</span>
          <h1 className="text-3xl sm:text-4xl font-[Space_Grotesk] font-bold text-white mt-3 mb-4">
            How <span className="gradient-text">LungAI</span> Works
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto">From image upload to diagnosis — here is a detailed look at every step our AI takes to analyze your chest X-ray.</p>
        </motion.div>

        {/* Steps */}
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-teal-500/30 via-cyan-500/20 to-transparent hidden sm:block" />

          <div className="space-y-12">
            {steps.map((step, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className={`relative flex flex-col md:flex-row gap-6 md:gap-12 ${i % 2 === 1 ? 'md:flex-row-reverse' : ''}`}>
                {/* Icon dot */}
                <div className="hidden sm:flex absolute left-6 md:left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-navy-900 border-2 border-teal-500/30 items-center justify-center z-10">
                  <step.icon className="w-5 h-5 text-teal-400" />
                </div>

                {/* Content card */}
                <div className={`md:w-1/2 ${i % 2 === 0 ? 'md:pr-16' : 'md:pl-16'}`}>
                  <div className="glass-card rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-3 sm:hidden">
                      <div className="w-10 h-10 rounded-xl bg-teal-500/10 flex items-center justify-center">
                        <step.icon className="w-5 h-5 text-teal-400" />
                      </div>
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">{step.title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed mb-3">{step.desc}</p>
                    <div className="p-3 rounded-lg bg-navy-900/50 border border-slate-800">
                      <p className="text-xs text-slate-500 leading-relaxed flex items-start gap-2">
                        <ArrowRight className="w-3 h-3 text-teal-500 shrink-0 mt-0.5" />
                        {step.detail}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Spacer for opposite side */}
                <div className="hidden md:block md:w-1/2" />
              </motion.div>
            ))}
          </div>
        </div>

        <div className="section-divider my-20" />

        {/* CNN Architecture */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-20">
          <div className="text-center mb-12">
            <span className="text-xs text-teal-400 font-medium uppercase tracking-widest">Architecture</span>
            <h2 className="text-2xl sm:text-3xl font-[Space_Grotesk] font-bold text-white mt-3 mb-4">Neural Network <span className="gradient-text">Architecture</span></h2>
          </div>

          <div className="glass-card rounded-2xl p-8 overflow-x-auto">
            <div className="flex items-center gap-2 min-w-[700px] justify-center">
              {[
                { label: 'Input', sub: '3×224×224' },
                { label: 'Conv Block 1', sub: '8 filters' },
                { label: 'Pool', sub: '2×2' },
                { label: 'Conv Block 2', sub: '20 filters' },
                { label: 'Pool', sub: '2×2' },
                { label: 'Conv 1×1', sub: '10 filters' },
                { label: 'Pool', sub: '2×2' },
                { label: 'Conv Blocks', sub: '20→32→10' },
                { label: 'Conv Blocks', sub: '10→14→16' },
                { label: 'GAP', sub: '4×4' },
                { label: 'Output', sub: '2 classes' },
              ].map((block, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className={`px-3 py-2 rounded-lg border text-center min-w-[75px] ${i === 0 || i === 10 ? 'bg-teal-500/10 border-teal-500/30' : 'bg-navy-800 border-slate-700'}`}>
                    <p className="text-xs font-medium text-white whitespace-nowrap">{block.label}</p>
                    <p className="text-[10px] text-slate-500">{block.sub}</p>
                  </div>
                  {i < 10 && <ArrowRight className="w-3 h-3 text-slate-600 shrink-0" />}
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Tech Stack */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="text-center mb-12">
            <span className="text-xs text-teal-400 font-medium uppercase tracking-widest">Technology</span>
            <h2 className="text-2xl sm:text-3xl font-[Space_Grotesk] font-bold text-white mt-3">Tech <span className="gradient-text">Stack</span></h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {techStack.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card rounded-2xl p-6 text-center">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-teal-500/15">
                  <t.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-base font-semibold text-white mb-2">{t.name}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{t.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
