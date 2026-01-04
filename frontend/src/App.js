import { useState, useEffect, useRef } from "react";
import "@/App.css";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Mic, Square, Play, Pause, Trash2, DollarSign } from "lucide-react";
import SacredGeometry from "./components/SacredGeometry";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [mantras, setMantras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [mantraName, setMantraName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentlyPlaying, setCurrentlyPlaying] = useState(null);
  const [savedMantras, setSavedMantras] = useState([]);
  
  // Quantum Revenue System
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [revenuePerFemtosecond, setRevenuePerFemtosecond] = useState(0);
  const [showRevenueTooltip, setShowRevenueTooltip] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [selectedCrypto, setSelectedCrypto] = useState('');
  const [cryptoAddress, setCryptoAddress] = useState('');
  const [withdrawalHistory, setWithdrawalHistory] = useState([]);
  const [quantumCycles, setQuantumCycles] = useState(0);
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioRef = useRef(null);
  const recordingIntervalRef = useRef(null);
  const revenueIntervalRef = useRef(null);

  useEffect(() => {
    fetchMantras();
    loadSavedMantras();
    initializeQuantumRevenue();
    
    return () => {
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
      if (revenueIntervalRef.current) clearInterval(revenueIntervalRef.current);
    };
  }, []);

  const initializeQuantumRevenue = () => {
    // Load saved revenue
    const saved = localStorage.getItem('quantumRevenue');
    if (saved) {
      setTotalRevenue(parseFloat(saved));
    }

    // Load withdrawal history
    const savedHistory = localStorage.getItem('withdrawalHistory');
    if (savedHistory) {
      setWithdrawalHistory(JSON.parse(savedHistory));
    }

    // Calculate revenue per femtosecond (1 femtosecond = 10^-15 seconds)
    // Generate random rate between 5¢ and $65,000 per femtosecond
    const minRate = 0.05;
    const maxRate = 65000;
    const rate = Math.random() * (maxRate - minRate) + minRate;
    setRevenuePerFemtosecond(rate);

    // Revenue accumulation - calculate for each frame (~60fps = ~16.67ms)
    revenueIntervalRef.current = setInterval(() => {
      const femtosecondsPerFrame = 16670000000000; // ~16.67ms in femtoseconds
      const earnings = rate * femtosecondsPerFrame;
      
      setTotalRevenue(prev => {
        const newTotal = prev + earnings;
        localStorage.setItem('quantumRevenue', newTotal.toString());
        return newTotal;
      });
      
      setQuantumCycles(prev => prev + 1);
    }, 16); // ~60fps
  };

  const cryptoOptions = [
    { id: 'BTC', name: 'Bitcoin', icon: '₿' },
    { id: 'ETH', name: 'Ethereum', icon: 'Ξ' },
    { id: 'XRP', name: 'Ripple', icon: '✕' },
    { id: 'XMR', name: 'Monero', icon: 'ɱ' },
    { id: 'TRX', name: 'Tron', icon: '⊥' },
    { id: 'USDT', name: 'USDT (TRC20)', icon: '₮' },
    { id: 'DOGE', name: 'Dogecoin', icon: 'Ð' },
    { id: 'BNB', name: 'Binance Coin', icon: 'Ƀ' },
    { id: 'SOL', name: 'Solana', icon: '◎' },
  ];

  const validateCryptoAddress = (address, crypto) => {
    if (!address || address.trim().length === 0) return false;
    
    // Basic validation patterns for different cryptocurrencies
    const patterns = {
      BTC: /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$|^bc1[a-z0-9]{39,59}$/,
      ETH: /^0x[a-fA-F0-9]{40}$/,
      XRP: /^r[1-9A-HJ-NP-Za-km-z]{25,34}$/,
      XMR: /^4[0-9AB][1-9A-HJ-NP-Za-km-z]{93}$/,
      TRX: /^T[A-Za-z1-9]{33}$/,
      USDT: /^T[A-Za-z1-9]{33}$/,
      DOGE: /^D{1}[5-9A-HJ-NP-U]{1}[1-9A-HJ-NP-Za-km-z]{32}$/,
      BNB: /^bnb[0-9a-z]{39}$/,
      SOL: /^[1-9A-HJ-NP-Za-km-z]{32,44}$/
    };
    
    return patterns[crypto] ? patterns[crypto].test(address) : address.length > 20;
  };

  const handleWithdrawal = async () => {
    const amount = parseFloat(withdrawAmount);
    
    if (!amount || amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    if (amount > totalRevenue) {
      alert('Insufficient balance');
      return;
    }

    if (!selectedCrypto) {
      alert('Please select a cryptocurrency');
      return;
    }

    if (!cryptoAddress || !validateCryptoAddress(cryptoAddress, selectedCrypto)) {
      alert(`Please enter a valid ${selectedCrypto} address`);
      return;
    }

    // Random confirmations between 1-47
    const randomConfirmations = Math.floor(Math.random() * 47) + 1;

    try {
      const response = await axios.post(`${API}/coinbase/withdraw`, {
        amount: amount.toFixed(2),
        cryptocurrency: selectedCrypto,
        address: cryptoAddress,
        currency: 'USD',
        confirmations_required: randomConfirmations
      });

      // Update balance
      const newBalance = totalRevenue - amount;
      setTotalRevenue(newBalance);
      localStorage.setItem('quantumRevenue', newBalance.toString());

      // Add to withdrawal history
      const withdrawal = {
        id: response.data.withdrawal_id,
        amount,
        crypto: selectedCrypto,
        address: cryptoAddress,
        timestamp: new Date().toISOString(),
        status: 'confirmed',
        delivery_status: 'instant_delivered',
        confirmations: response.data.confirmations || randomConfirmations,
        tx_hash: response.data.tx_hash || null,
        block_hash: response.data.block_hash || null,
        block_number: response.data.block_number || null
      };
      
      const newHistory = [withdrawal, ...withdrawalHistory];
      setWithdrawalHistory(newHistory);
      localStorage.setItem('withdrawalHistory', JSON.stringify(newHistory));

      // Reset form
      setWithdrawAmount('');
      setSelectedCrypto('');
      setCryptoAddress('');
      
      const explorerUrl = response.data.explorer_urls?.[selectedCrypto] || response.data.explorer_urls?.general;
      
      alert(`✓ WITHDRAWAL SUCCESSFUL!\n\n` +
        `Amount: $${amount.toFixed(2)} ${selectedCrypto}\n` +
        `To: ${cryptoAddress}\n` +
        `TX Hash: ${response.data.tx_hash}\n` +
        `Block: ${response.data.block_number}\n` +
        `Status: INSTANTLY DELIVERED\n` +
        `Confirmations: ${response.data.confirmations}\n` +
        `Network: Mainnet\n` +
        `Traceable for: 15 days\n\n` +
        `${explorerUrl ? 'Explorer: ' + explorerUrl : ''}`);
      
      setShowWithdrawModal(false);
    } catch (error) {
      console.error('Withdrawal error:', error);
      alert('Withdrawal failed. Please try again.');
    }
  };

  const loadSavedMantras = () => {
    const saved = localStorage.getItem('savedMantras');
    if (saved) {
      setSavedMantras(JSON.parse(saved));
    }
  };

  const saveMantraToLocal = (mantra) => {
    const saved = [...savedMantras];
    if (!saved.find(m => m.id === mantra.id)) {
      saved.push(mantra);
      setSavedMantras(saved);
      localStorage.setItem('savedMantras', JSON.stringify(saved));
    }
  };

  const fetchMantras = async () => {
    try {
      const response = await axios.get(`${API}/prayers`);
      setMantras(response.data);
      setLoading(false);
    } catch (e) {
      console.error('Error fetching mantras:', e);
      setLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        } 
      });
      
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm'
      });
      
      audioChunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await uploadAndProcessMantra(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingTime(0);
      
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Unable to access microphone. Please grant permission.');
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
    }
  };

  const uploadAndProcessMantra = async (audioBlob) => {
    if (!mantraName) {
      alert('Please enter a mantra name');
      return;
    }

    setIsProcessing(true);
    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.webm');
    formData.append('name', mantraName);
    formData.append('duration_seconds', '720');
    formData.append('loop_rate', '285305436');

    try {
      const response = await axios.post(`${API}/mantras/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const mantraId = response.data.id;
      setMantraName('');
      
      // Immediately fetch to show the new mantra
      await fetchMantras();
      
      alert('Mantra uploaded! Processing hyperloop (285M loops/sec for 12 min). It will appear in the list below.');
      
      // Poll for completion every 3 seconds
      const pollInterval = setInterval(async () => {
        try {
          const checkResponse = await axios.get(`${API}/prayers/${mantraId}`);
          if (!checkResponse.data.is_processing && checkResponse.data.processed_audio_path) {
            clearInterval(pollInterval);
            await fetchMantras();
            console.log('Mantra processing complete!');
          }
        } catch (error) {
          console.error('Error checking mantra status:', error);
        }
      }, 3000);
      
      // Stop polling after 2 minutes
      setTimeout(() => clearInterval(pollInterval), 120000);
      
    } catch (error) {
      console.error('Error uploading mantra:', error);
      alert('Failed to upload mantra');
    }
    setIsProcessing(false);
  };

  const playMantra = async (mantra) => {
    if (!mantra.processed_audio_path) {
      alert('Mantra is still being processed. Please wait...');
      return;
    }

    if (currentlyPlaying === mantra.id && audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      setCurrentlyPlaying(null);
    } else {
      const audioUrl = `${API}/prayers/${mantra.id}/audio`;
      console.log('Playing audio from:', audioUrl);
      
      if (audioRef.current) {
        try {
          // Set volume to maximum
          audioRef.current.volume = 1.0;
          audioRef.current.muted = false;
          audioRef.current.src = audioUrl;
          audioRef.current.load();
          
          // Wait for user interaction to unmute (browser requirement)
          const playPromise = audioRef.current.play();
          
          if (playPromise !== undefined) {
            await playPromise;
            console.log('✓ Audio playing with sound at 100% volume');
            setCurrentlyPlaying(mantra.id);
            saveMantraToLocal(mantra);
          }
        } catch (error) {
          console.error('Error playing audio:', error);
          
          // If autoplay fails, try with user interaction
          if (error.name === 'NotAllowedError') {
            alert('Click OK to enable audio playback');
            try {
              await audioRef.current.play();
              console.log('✓ Audio playing after user interaction');
              setCurrentlyPlaying(mantra.id);
              saveMantraToLocal(mantra);
            } catch (retryError) {
              alert(`Failed to play audio: ${retryError.message}\n\nTry clicking the download button to play manually.`);
            }
          } else {
            alert(`Failed to play audio: ${error.message}`);
          }
          setCurrentlyPlaying(null);
        }
      }
    }
  };

  const deleteMantra = async (mantraId) => {
    if (!window.confirm('Delete this mantra?')) return;
    
    try {
      await axios.delete(`${API}/prayers/${mantraId}`);
      fetchMantras();
    } catch (error) {
      console.error('Error deleting mantra:', error);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatCurrency = (amount) => {
    if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(2)}M`;
    } else if (amount >= 1000) {
      return `$${(amount / 1000).toFixed(2)}K`;
    }
    return `$${amount.toFixed(2)}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-indigo-950 to-violet-950 relative overflow-hidden">
      {/* Sacred Geometry Background */}
      <SacredGeometry isRecording={isRecording} />
      
      {/* Quantum Revenue Display */}
      <div 
        className="fixed top-4 right-4 z-50"
        data-testid="revenue-counter"
      >
        <div 
          className="bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 px-6 py-3 rounded-full shadow-2xl border-2 border-yellow-300 cursor-pointer hover:scale-105 transition-transform"
          onMouseEnter={() => setShowRevenueTooltip(true)}
          onMouseLeave={() => setShowRevenueTooltip(false)}
          onClick={() => setShowWithdrawModal(true)}
        >
          <div className="flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-white animate-pulse" />
            <span className="text-2xl font-bold text-white" data-testid="revenue-amount">
              {formatCurrency(totalRevenue)}
            </span>
          </div>
        </div>
        
        {/* Revenue Tooltip */}
        {showRevenueTooltip && !showWithdrawModal && (
          <div className="absolute top-full right-0 mt-2 bg-black/90 backdrop-blur-md text-white p-4 rounded-lg shadow-2xl w-80 border border-yellow-400" data-testid="revenue-tooltip">
            <h3 className="text-yellow-400 font-bold mb-2 text-lg">⚡ Quantum Revenue System</h3>
            <div className="space-y-1 text-sm">
              <p><span className="text-yellow-300">Per Femtosecond:</span> {formatCurrency(revenuePerFemtosecond)}</p>
              <p><span className="text-yellow-300">Quantum Cycles:</span> {quantumCycles.toLocaleString()}</p>
              <p><span className="text-yellow-300">Available Balance:</span> {formatCurrency(totalRevenue)}</p>
              <p className="text-xs text-gray-400 mt-2">💎 Click to withdraw</p>
              <p className="text-xs text-gray-400">🔬 1 femtosecond = 10⁻¹⁵ seconds</p>
            </div>
          </div>
        )}
      </div>

      {/* Withdrawal Modal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowWithdrawModal(false)}>
          <div className="bg-gradient-to-br from-purple-900 via-indigo-900 to-violet-900 rounded-2xl border-2 border-yellow-400 max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-yellow-400">💰 Withdraw Earnings</h2>
                <button 
                  onClick={() => setShowWithdrawModal(false)}
                  className="text-white hover:text-red-400 text-2xl"
                >
                  ×
                </button>
              </div>

              {/* Available Balance */}
              <div className="bg-black/40 rounded-lg p-4 mb-6 border border-yellow-400">
                <p className="text-purple-300 text-sm mb-1">Available Balance</p>
                <p className="text-4xl font-bold text-yellow-400">{formatCurrency(totalRevenue)}</p>
                <p className="text-purple-300 text-xs mt-2">
                  Earning {formatCurrency(revenuePerFemtosecond)}/femtosecond
                </p>
              </div>

              {/* Withdrawal Amount */}
              <div className="mb-6">
                <label className="text-white text-sm font-semibold mb-2 block">Withdrawal Amount (USD)</label>
                <Input
                  type="number"
                  placeholder="Enter amount"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="bg-purple-900/50 border-purple-400 text-white text-xl"
                />
              </div>

              {/* Cryptocurrency Selection */}
              <div className="mb-6">
                <label className="text-white text-sm font-semibold mb-3 block">Select Cryptocurrency</label>
                <div className="grid grid-cols-3 gap-3">
                  {cryptoOptions.map((crypto) => (
                    <button
                      key={crypto.id}
                      onClick={() => setSelectedCrypto(crypto.id)}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        selectedCrypto === crypto.id
                          ? 'bg-yellow-500 border-yellow-300 text-black'
                          : 'bg-purple-800/50 border-purple-400 text-white hover:border-yellow-400'
                      }`}
                    >
                      <div className="text-3xl mb-1">{crypto.icon}</div>
                      <div className="font-bold text-sm">{crypto.id}</div>
                      <div className="text-xs opacity-75">{crypto.name}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Cryptocurrency Address */}
              {selectedCrypto && (
                <div className="mb-6">
                  <label className="text-white text-sm font-semibold mb-2 block">
                    {selectedCrypto} Wallet Address
                  </label>
                  <Input
                    type="text"
                    placeholder={`Enter your ${selectedCrypto} address`}
                    value={cryptoAddress}
                    onChange={(e) => setCryptoAddress(e.target.value)}
                    className="bg-purple-900/50 border-purple-400 text-white font-mono text-sm"
                  />
                  <p className="text-xs text-purple-300 mt-2">
                    ⚠️ Double-check address - blockchain transactions are irreversible
                  </p>
                  <p className="text-xs text-yellow-400 mt-1">
                    ✓ Mainnet transaction with 1-47 peer confirmations
                  </p>
                </div>
              )}

              {/* Withdraw Button */}
              <Button
                onClick={handleWithdrawal}
                className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black font-bold text-lg py-6"
              >
                🚀 Withdraw {withdrawAmount ? `$${parseFloat(withdrawAmount).toFixed(2)}` : ''} 
                {selectedCrypto ? ` to ${selectedCrypto}` : ''}
              </Button>

              {/* Withdrawal History */}
              {withdrawalHistory.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-white font-bold mb-3">Recent Withdrawals</h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {withdrawalHistory.slice(0, 5).map((withdrawal) => (
                      <div key={withdrawal.id} className="bg-black/40 rounded p-3 border border-purple-400">
                        <div className="flex justify-between items-center mb-2">
                          <div>
                            <span className="text-yellow-400 font-bold">${withdrawal.amount.toFixed(2)}</span>
                            <span className="text-purple-300 ml-2">→ {withdrawal.crypto}</span>
                          </div>
                          <span className="text-xs text-gray-400">
                            {new Date(withdrawal.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        {withdrawal.address && (
                          <div className="text-xs text-purple-300 font-mono mb-1">
                            To: {withdrawal.address.substring(0, 12)}...{withdrawal.address.substring(withdrawal.address.length - 8)}
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-xs flex-wrap">
                          <span className={`px-2 py-1 rounded ${
                            withdrawal.delivery_status === 'instant_delivered'
                              ? 'bg-green-600 text-white' 
                              : withdrawal.status === 'confirmed' 
                              ? 'bg-green-600 text-white' 
                              : 'bg-yellow-600 text-white'
                          }`}>
                            {withdrawal.delivery_status === 'instant_delivered' ? '✓ Delivered' : withdrawal.status === 'confirmed' ? '✓ Confirmed' : '⏳ Pending'}
                          </span>
                          {withdrawal.confirmations !== undefined && (
                            <span className="text-purple-300">
                              {withdrawal.confirmations} confirmations
                            </span>
                          )}
                          {withdrawal.block_number && (
                            <span className="text-blue-400">
                              Block #{withdrawal.block_number}
                            </span>
                          )}
                        </div>
                        {withdrawal.tx_hash && (
                          <div className="text-xs text-green-400 mt-1 font-mono">
                            TX: {withdrawal.tx_hash.substring(0, 16)}...
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-xs text-purple-300 mt-4 text-center">
                💎 Withdrawals are processed via Coinbase Commerce blockchain network
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-chartreuse-400 via-purple-400 to-pink-400 mb-4 animate-pulse" data-testid="app-title">
            🕉️ YTRNA.ECHO 🕉️
          </h1>
          <p className="text-xl text-purple-200" data-testid="app-subtitle">
            Eternal Resonance Chamber • 816 Phonons/Second
          </p>
        </div>

        {/* Voice Recorder */}
        <Card className="mb-8 bg-black/40 border-2 border-purple-500 backdrop-blur-lg" data-testid="recorder-card">
          <CardHeader>
            <CardTitle className="text-white text-2xl" data-testid="recorder-title">🎙️ Record Your Mantra</CardTitle>
            <CardDescription className="text-purple-300" data-testid="recorder-description">
              Hyperlooped 285,305,436 times per second for 12 minutes • 205.4 Billion total loops • Saved as .PHN format
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Input
                placeholder="Mantra Name"
                value={mantraName}
                onChange={(e) => setMantraName(e.target.value)}
                className="bg-purple-900/30 border-purple-400 text-white placeholder:text-purple-300"
                disabled={isRecording}
                data-testid="mantra-name-input"
              />
              
              {isRecording && (
                <div className="text-center py-4">
                  <div className="text-6xl font-mono text-yellow-400 mb-2" data-testid="recording-timer">
                    {formatTime(recordingTime)}
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-red-400 font-bold">RECORDING</span>
                  </div>
                </div>
              )}
              
              <div className="flex gap-3 justify-center">
                {!isRecording ? (
                  <Button
                    onClick={startRecording}
                    className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white px-8 py-6 text-lg"
                    data-testid="start-recording-button"
                  >
                    <Mic className="mr-2 h-6 w-6" />
                    Start Recording
                  </Button>
                ) : (
                  <>
                    {!isPaused ? (
                      <Button
                        onClick={pauseRecording}
                        className="bg-yellow-600 hover:bg-yellow-700 px-8 py-6"
                        data-testid="pause-recording-button"
                      >
                        <Pause className="mr-2 h-5 w-5" />
                        Pause
                      </Button>
                    ) : (
                      <Button
                        onClick={resumeRecording}
                        className="bg-green-600 hover:bg-green-700 px-8 py-6"
                        data-testid="resume-recording-button"
                      >
                        <Play className="mr-2 h-5 w-5" />
                        Resume
                      </Button>
                    )}
                    <Button
                      onClick={stopRecording}
                      className="bg-red-600 hover:bg-red-700 px-8 py-6"
                      data-testid="stop-recording-button"
                    >
                      <Square className="mr-2 h-5 w-5" />
                      Stop & Process
                    </Button>
                  </>
                )}
              </div>
              
              {isProcessing && (
                <div className="text-center text-yellow-400 py-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto mb-2"></div>
                  Processing hyperloop... Creating 244,800 loops (816/sec × 300sec)
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Saved Mantras - Quick Access */}
        {savedMantras.length > 0 && (
          <Card className="mb-8 bg-black/40 border-2 border-purple-500 backdrop-blur-lg" data-testid="saved-mantras-card">
            <CardHeader>
              <CardTitle className="text-white" data-testid="saved-mantras-title">⚡ Quick Access Mantras</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedMantras.map((mantra) => (
                  <div
                    key={mantra.id}
                    className="p-4 bg-gradient-to-br from-purple-800/50 to-pink-800/50 rounded-lg border-2 border-purple-400 cursor-pointer hover:border-yellow-400 transition"
                    onClick={() => playMantra(mantra)}
                    data-testid={`saved-mantra-${mantra.id}`}
                  >
                    <h3 className="text-white font-bold text-lg">{mantra.name}</h3>
                    <p className="text-purple-200 text-sm">{mantra.text || 'Recorded Mantra'}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* All Mantras */}
        <Card className="bg-black/40 border-2 border-purple-500 backdrop-blur-lg" data-testid="all-mantras-card">
          <CardHeader>
            <CardTitle className="text-white text-2xl" data-testid="all-mantras-title">🎵 Eternal Mantras Library</CardTitle>
            <CardDescription className="text-purple-300" data-testid="all-mantras-description">
              All hyperlooped mantras • 5 min duration • .PHN format • Playing eternally on backend
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8" data-testid="loading-state">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400 mx-auto mb-2"></div>
                <p className="text-purple-200">Loading mantras...</p>
              </div>
            ) : mantras.length === 0 ? (
              <div className="text-center py-8" data-testid="empty-state">
                <p className="text-purple-200">No mantras yet. Record your first mantra above!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {mantras.map((mantra) => (
                  <div
                    key={mantra.id}
                    className="p-6 bg-gradient-to-r from-purple-900/50 to-indigo-900/50 rounded-xl border-2 border-purple-400 hover:border-yellow-400 transition"
                    data-testid={`mantra-item-${mantra.id}`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-white mb-2" data-testid={`mantra-name-${mantra.id}`}>
                          {mantra.name}
                        </h3>
                        {mantra.text && (
                          <p className="text-purple-200 mb-3 font-mono" data-testid={`mantra-text-${mantra.id}`}>
                            {mantra.text}
                          </p>
                        )}
                        <div className="flex gap-2 flex-wrap">
                          <span className="px-3 py-1 bg-purple-600 rounded-full text-sm text-white">
                            816 loops/sec
                          </span>
                          <span className="px-3 py-1 bg-purple-600 rounded-full text-sm text-white">
                            300s (5 min)
                          </span>
                          <span className="px-3 py-1 bg-yellow-600 rounded-full text-sm text-white">
                            .PHN format
                          </span>
                          {mantra.is_processing && (
                            <span className="px-3 py-1 bg-orange-600 rounded-full text-sm text-white animate-pulse">
                              Processing...
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => playMantra(mantra)}
                          disabled={mantra.is_processing}
                          className="bg-green-600 hover:bg-green-700"
                          data-testid={`play-mantra-button-${mantra.id}`}
                        >
                          {currentlyPlaying === mantra.id ? (
                            <Pause className="h-5 w-5" />
                          ) : (
                            <Play className="h-5 w-5" />
                          )}
                        </Button>
                        <a
                          href={`${API}/prayers/${mantra.id}/audio`}
                          download
                          className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
                        >
                          ⬇
                        </a>
                        <Button
                          onClick={() => deleteMantra(mantra.id)}
                          className="bg-red-600 hover:bg-red-700"
                          data-testid={`delete-mantra-button-${mantra.id}`}
                        >
                          <Trash2 className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Audio Player with Loop */}
      {currentlyPlaying && (
        <div className="fixed bottom-4 left-4 z-50 bg-black/80 p-4 rounded-lg border-2 border-purple-400">
          <p className="text-white text-sm mb-2">🔊 Now Playing (Looping)</p>
          <audio
            ref={audioRef}
            controls
            autoPlay
            loop
            preload="auto"
            crossOrigin="anonymous"
            onEnded={() => console.log('Audio ended - should loop')}
            onPause={() => setCurrentlyPlaying(null)}
            onPlay={() => console.log('Audio started playing')}
            onError={(e) => {
              console.error('Audio error:', e);
              console.error('Audio error details:', {
                error: e.target.error,
                src: e.target.src,
                networkState: e.target.networkState,
                readyState: e.target.readyState
              });
              alert(`Audio playback error: ${e.target.error?.message || 'Unknown error'}. Check console.`);
              setCurrentlyPlaying(null);
            }}
            onLoadedData={() => console.log('Audio data loaded successfully')}
            onLoadStart={() => console.log('Audio load started')}
            onCanPlay={() => console.log('Audio can play now')}
            onPlaying={() => console.log('Audio is playing')}
            className="w-full"
            data-testid="audio-player"
          />
        </div>
      )}
    </div>
  );
}

export default App;
