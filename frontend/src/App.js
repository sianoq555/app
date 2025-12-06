import { useState, useEffect, useRef } from "react";
import "@/App.css";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, Play, Pause, Trash2, Plus } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [prayers, setPrayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newPrayer, setNewPrayer] = useState({ name: "", text: "" });
  const [isCreating, setIsCreating] = useState(false);
  const [currentlyPlaying, setCurrentlyPlaying] = useState(null);
  const [savedPrayers, setSavedPrayers] = useState([]);
  const audioRef = useRef(null);

  useEffect(() => {
    fetchPrayers();
    loadSavedPrayers();
  }, []);

  const loadSavedPrayers = () => {
    const saved = localStorage.getItem('savedPrayers');
    if (saved) {
      setSavedPrayers(JSON.parse(saved));
    }
  };

  const savePrayerToLocal = (prayer) => {
    const saved = [...savedPrayers];
    if (!saved.find(p => p.id === prayer.id)) {
      saved.push(prayer);
      setSavedPrayers(saved);
      localStorage.setItem('savedPrayers', JSON.stringify(saved));
    }
  };

  const removeSavedPrayer = (prayerId) => {
    const saved = savedPrayers.filter(p => p.id !== prayerId);
    setSavedPrayers(saved);
    localStorage.setItem('savedPrayers', JSON.stringify(saved));
  };

  const fetchPrayers = async () => {
    try {
      const response = await axios.get(`${API}/prayers`);
      setPrayers(response.data);
      setLoading(false);
    } catch (e) {
      console.error('Error fetching prayers:', e);
      setLoading(false);
    }
  };

  const createPrayer = async () => {
    if (!newPrayer.name || !newPrayer.text) {
      alert('Please provide both name and prayer text');
      return;
    }

    setIsCreating(true);
    try {
      await axios.post(`${API}/prayers`, {
        name: newPrayer.name,
        text: newPrayer.text,
        duration_seconds: 300,
        loop_rate: 816
      });
      setNewPrayer({ name: "", text: "" });
      fetchPrayers();
      alert('Prayer created! Processing hyperloop (816x/sec for 5 min)...');
    } catch (e) {
      console.error('Error creating prayer:', e);
      alert('Failed to create prayer');
    }
    setIsCreating(false);
  };

  const deletePrayer = async (prayerId) => {
    if (!window.confirm('Are you sure you want to delete this prayer?')) {
      return;
    }

    try {
      await axios.delete(`${API}/prayers/${prayerId}`);
      fetchPrayers();
      removeSavedPrayer(prayerId);
    } catch (e) {
      console.error('Error deleting prayer:', e);
      alert('Failed to delete prayer');
    }
  };

  const playPrayer = (prayer) => {
    if (!prayer.processed_audio_path) {
      alert('Prayer is still being processed. Please wait...');
      return;
    }

    if (currentlyPlaying === prayer.id && audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      setCurrentlyPlaying(null);
    } else {
      const audioUrl = `${API}/prayers/${prayer.id}/audio`;
      if (audioRef.current) {
        audioRef.current.src = audioUrl;
        audioRef.current.play();
        setCurrentlyPlaying(prayer.id);
        savePrayerToLocal(prayer);
      }
    }
  };

  const createDonation = async () => {
    try {
      const response = await axios.post(`${API}/coinbase/charge`, {
        name: "Chantry Eon Donation",
        description: "Support eternal prayers",
        amount: "10.00",
        currency: "USD"
      });
      
      if (response.data.data && response.data.data.hosted_url) {
        window.open(response.data.data.hosted_url, '_blank');
      }
    } catch (e) {
      console.error('Error creating donation:', e);
      alert('Failed to create donation link');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4" data-testid="app-title">
            Chantry Eon
          </h1>
          <p className="text-xl text-purple-200" data-testid="app-subtitle">
            Eternal Prayer Service - Hyperlooped 816x per second
          </p>
          <Button
            onClick={createDonation}
            className="mt-4 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600"
            data-testid="donate-button"
          >
            💝 Support with Coinbase Commerce
          </Button>
        </div>

        {/* Create New Prayer */}
        <Card className="mb-8 bg-white/10 border-purple-400 backdrop-blur-sm" data-testid="create-prayer-card">
          <CardHeader>
            <CardTitle className="text-white" data-testid="create-prayer-title">Create New Prayer</CardTitle>
            <CardDescription className="text-purple-200" data-testid="create-prayer-description">
              Your prayer will be hyperlooped 816 times per second for 5 minutes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Input
                placeholder="Prayer Name"
                value={newPrayer.name}
                onChange={(e) => setNewPrayer({ ...newPrayer, name: e.target.value })}
                className="bg-white/20 border-purple-300 text-white placeholder:text-purple-200"
                data-testid="prayer-name-input"
              />
              <Textarea
                placeholder="Prayer Text (this will be displayed while playing)"
                value={newPrayer.text}
                onChange={(e) => setNewPrayer({ ...newPrayer, text: e.target.value })}
                className="bg-white/20 border-purple-300 text-white placeholder:text-purple-200 min-h-[120px]"
                data-testid="prayer-text-input"
              />
              <Button
                onClick={createPrayer}
                disabled={isCreating}
                className="w-full bg-purple-600 hover:bg-purple-700"
                data-testid="create-prayer-button"
              >
                {isCreating ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating...</>
                ) : (
                  <><Plus className="mr-2 h-4 w-4" /> Create Prayer</>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Saved Prayers for Quick Access */}
        {savedPrayers.length > 0 && (
          <Card className="mb-8 bg-white/10 border-purple-400 backdrop-blur-sm" data-testid="saved-prayers-card">
            <CardHeader>
              <CardTitle className="text-white" data-testid="saved-prayers-title">Quick Access - Saved Prayers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedPrayers.map((prayer) => (
                  <div
                    key={prayer.id}
                    className="p-4 bg-purple-800/50 rounded-lg border border-purple-400 cursor-pointer hover:bg-purple-700/50 transition"
                    onClick={() => playPrayer(prayer)}
                    data-testid={`saved-prayer-${prayer.id}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-white font-semibold">{prayer.name}</h3>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeSavedPrayer(prayer.id);
                        }}
                        className="h-6 w-6 p-0 text-purple-300 hover:text-red-400"
                        data-testid={`remove-saved-prayer-${prayer.id}`}
                      >
                        ×
                      </Button>
                    </div>
                    <p className="text-purple-200 text-sm line-clamp-2">{prayer.text}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* All Prayers */}
        <Card className="bg-white/10 border-purple-400 backdrop-blur-sm" data-testid="all-prayers-card">
          <CardHeader>
            <CardTitle className="text-white" data-testid="all-prayers-title">All Prayers</CardTitle>
            <CardDescription className="text-purple-200" data-testid="all-prayers-description">
              Click to play or save for quick access
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8" data-testid="loading-state">
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-purple-300" />
                <p className="text-purple-200 mt-2">Loading prayers...</p>
              </div>
            ) : prayers.length === 0 ? (
              <div className="text-center py-8" data-testid="empty-state">
                <p className="text-purple-200">No prayers yet. Create your first prayer above!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {prayers.map((prayer) => (
                  <div
                    key={prayer.id}
                    className="p-4 bg-purple-800/50 rounded-lg border border-purple-400"
                    data-testid={`prayer-item-${prayer.id}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-white mb-1" data-testid={`prayer-name-${prayer.id}`}>
                          {prayer.name}
                        </h3>
                        <div className="flex gap-2 mb-2">
                          <Badge variant="secondary" className="bg-purple-600" data-testid={`prayer-badge-loops-${prayer.id}`}>
                            {prayer.loop_rate} loops/sec
                          </Badge>
                          <Badge variant="secondary" className="bg-purple-600" data-testid={`prayer-badge-duration-${prayer.id}`}>
                            {prayer.duration_seconds}s duration
                          </Badge>
                          {prayer.is_processing && (
                            <Badge variant="secondary" className="bg-yellow-600" data-testid={`prayer-badge-processing-${prayer.id}`}>
                              Processing...
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => playPrayer(prayer)}
                          disabled={prayer.is_processing}
                          className="bg-green-600 hover:bg-green-700"
                          data-testid={`play-prayer-button-${prayer.id}`}
                        >
                          {currentlyPlaying === prayer.id ? (
                            <Pause className="h-4 w-4" />
                          ) : (
                            <Play className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deletePrayer(prayer.id)}
                          data-testid={`delete-prayer-button-${prayer.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="bg-purple-900/50 p-3 rounded border border-purple-500" data-testid={`prayer-text-display-${prayer.id}`}>
                      <p className="text-purple-100 text-sm font-mono whitespace-pre-wrap">
                        {prayer.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Hidden Audio Player */}
      <audio
        ref={audioRef}
        onEnded={() => setCurrentlyPlaying(null)}
        onPause={() => setCurrentlyPlaying(null)}
        autoPlay={false}
        data-testid="audio-player"
      />
    </div>
  );
}

export default App;
