"use client";

import { useState } from "react";
import {
  Container,
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Stack
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import VibeMap from "@/components/VibeMap";
import { VibeAnalysis, Location } from "@/types";

const Home = () => {
  const [input, setInput] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<VibeAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) {
      setError("Please enter some input to analyze");
      return;
    }

    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const response = await fetch("/api/analyze-vibe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          input,
          location: location.trim() || undefined
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to analyze vibe");
      }

      const data: VibeAnalysis = await response.json();
      setAnalysis(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4, textAlign: "center" }}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: "bold" }}>
          Find My Vibe
        </Typography>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          Discover locations that match your vibe
        </Typography>
      </Box>

      <Paper sx={{ p: 3, mb: 4 }}>
        <form onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField
              label="What vibe are you looking for?"
              placeholder="e.g., cozy coffee shop for studying, energetic nightlife, peaceful nature spot..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              fullWidth
              multiline
              rows={3}
              disabled={loading}
              aria-label="Vibe description input"
              sx={{
                "& .MuiOutlinedInput-root": {
                  "&:hover fieldset": {
                    borderColor: "primary.main"
                  }
                }
              }}
            />
            <TextField
              label="Location (optional)"
              placeholder="e.g., Austin, TX or San Francisco, CA"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              fullWidth
              disabled={loading}
              aria-label="Location input"
              sx={{
                "& .MuiOutlinedInput-root": {
                  "&:hover fieldset": {
                    borderColor: "primary.main"
                  }
                }
              }}
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading || !input.trim()}
              startIcon={loading ? <CircularProgress size={20} /> : <SearchIcon />}
              sx={{ py: 1.5 }}
            >
              {loading ? "Finding Your Vibe..." : "Find My Vibe"}
            </Button>
          </Stack>
        </form>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 4 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {analysis && (
        <Box>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: "bold" }}>
              {analysis.vibe}
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              {analysis.description}
            </Typography>
          </Paper>

          <Grid container spacing={3} sx={{ mb: 3 }}>
            {analysis.locations.map((location: Location, index: number) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Card
                  sx={{
                    height: "100%",
                    transition: "transform 0.2s, box-shadow 0.2s",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      boxShadow: 4
                    }
                  }}
                >
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {location.name}
                    </Typography>
                    <Typography variant="body2" color="primary" gutterBottom>
                      {location.type}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {location.description}
                    </Typography>
                    {location.address && (
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: "block" }}>
                        📍 {location.address}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Paper sx={{ height: 500, overflow: "hidden" }}>
            <VibeMap locations={analysis.locations} vibe={analysis.vibe} />
          </Paper>
        </Box>
      )}
    </Container>
  );
};

export default Home;
