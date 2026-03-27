import { Link } from 'react-router-dom';
import { Trash2, MapPin, ShieldCheck, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function Home() {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16 sm:pt-32 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-emerald-100 text-emerald-800 mb-6">
                <Trash2 className="h-4 w-4 mr-2" />
                Smart Waste Management
              </span>
              <h1 className="text-5xl sm:text-7xl font-bold tracking-tight text-zinc-900 mb-8">
                Clean Cities, <span className="text-emerald-600">Together.</span>
              </h1>
              <p className="max-w-2xl mx-auto text-lg text-zinc-600 mb-10">
                Report garbage dumped in public areas instantly. Help municipal authorities track and manage waste collection efficiently with EcoReport.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                <Link
                  to="/report"
                  className="w-full sm:w-auto px-8 py-4 bg-emerald-600 text-white rounded-full font-semibold text-lg hover:bg-emerald-700 transition-all flex items-center justify-center group"
                >
                  Start Reporting
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/dashboard"
                  className="w-full sm:w-auto px-8 py-4 bg-white text-zinc-900 border border-zinc-200 rounded-full font-semibold text-lg hover:bg-zinc-50 transition-all"
                >
                  View Dashboard
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
        
        {/* Background Decoration */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-10 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-emerald-400 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-200 rounded-full blur-3xl"></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-zinc-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-zinc-100">
              <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center mb-6">
                <MapPin className="h-6 w-6 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 mb-4">Instant Reporting</h3>
              <p className="text-zinc-600">
                Capture a photo and EcoReport automatically fetches your GPS location for precise tracking.
              </p>
            </div>
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-zinc-100">
              <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center mb-6">
                <ShieldCheck className="h-6 w-6 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 mb-4">AI Validation</h3>
              <p className="text-zinc-600">
                Our AI system validates reports to ensure accuracy and helps prioritize urgent waste collection.
              </p>
            </div>
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-zinc-100">
              <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center mb-6">
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 mb-4">Real-time Updates</h3>
              <p className="text-zinc-600">
                Track the status of your complaint from pending to completed and get notified when it's resolved.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-emerald-900 rounded-[3rem] p-12 sm:p-20 text-white relative overflow-hidden">
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-4xl font-bold mb-6 leading-tight">Empowering Citizens for a Greener Tomorrow</h2>
                <p className="text-emerald-100 text-lg mb-8">
                  Join thousands of citizens already making a difference in their communities. EcoReport bridges the gap between people and municipal services.
                </p>
                <div className="flex space-x-8">
                  <div>
                    <div className="text-4xl font-bold mb-1">500+</div>
                    <div className="text-emerald-200 text-sm uppercase tracking-wider">Reports Daily</div>
                  </div>
                  <div>
                    <div className="text-4xl font-bold mb-1">98%</div>
                    <div className="text-emerald-200 text-sm uppercase tracking-wider">Resolution Rate</div>
                  </div>
                </div>
              </div>
              <div className="hidden md:block">
                <div className="bg-emerald-800/50 backdrop-blur-xl p-8 rounded-3xl border border-emerald-700">
                  <div className="flex items-center space-x-4 mb-6">
                    <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center">
                      <AlertCircle className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <div className="font-bold text-white">New Report</div>
                      <div className="text-emerald-300 text-xs">2 mins ago • Sector 4</div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="h-2 bg-emerald-700 rounded-full w-full"></div>
                    <div className="h-2 bg-emerald-700 rounded-full w-3/4"></div>
                    <div className="h-2 bg-emerald-700 rounded-full w-1/2"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
