import React from "react";
import { Button, Grid, CircularProgress } from "@material-ui/core";
import {
  ArrowBack as ArrowBackIcon,
  Refresh as RefreshIcon,
  Add as AddIcon,
} from "@material-ui/icons";
import { useNavigate } from "react-router-dom";

function ScoresScreen() {
  const navigate = useNavigate();
  const [reachedResultsEnd, setReachedResultsEnd] = React.useState(false);
  const [fetchKey, setFetchKey] = React.useState(null);
  const [scoresLoading, setScoresLoading] = React.useState(false);
  const [scores, setScores] = React.useState([]);

  const getScores = (mode) => {
    if (mode === "refresh") {
      setScores([]);
      setReachedResultsEnd(false);
      setFetchKey(null);
    }

    const fetchKeyToUse = mode === "refresh" ? null : fetchKey;
    const scoresURL = process.env.REACT_APP__MMS_SCORES_URL;
    const apiKey = process.env.REACT_APP__MMS_SCORES_API_KEY;

    setScoresLoading(true);
    fetch(scoresURL, {
      headers: {
        "x-api-key": apiKey,
        "x-last-fetch-key": fetchKeyToUse || "",
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setScoresLoading(false);
        if (data.scores) {
          setScores((prev) => [...prev, ...data.scores]);
          if (!data.nextFetchKey) setReachedResultsEnd(true);
          setFetchKey(data.nextFetchKey);
        } else {
          setReachedResultsEnd(true);
        }
      })
      .catch((err) => {
        setScoresLoading(false);
        console.error("Error fetching scores:", err);
      });
  };

  React.useEffect(() => {
    getScores("");
  }, []);

  const handleRefreshClick = () => getScores("refresh");
  const handleLoadMore = () => getScores("append");

  // ✅ Inline CSS styles
  const styles = {
    container: {
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(135deg, #e3f2fd, #fce4ec)",
      fontFamily: "Arial, sans-serif",
      padding: "30px",
    },
    title: {
      fontSize: "2rem",
      fontWeight: "bold",
      color: "#1a237e",
      marginBottom: "25px",
      letterSpacing: "1px",
      textShadow: "1px 1px 3px rgba(0,0,0,0.2)",
    },
    scoreCard: {
      background: "#fff",
      width: "100%",
      maxWidth: "450px",
      borderRadius: "12px",
      boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
      padding: "20px",
      marginBottom: "15px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      transition: "transform 0.2s ease, box-shadow 0.2s ease",
      cursor: "default",
    },
    scoreCardHover: {
      transform: "scale(1.02)",
      boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
    },
    name: { fontWeight: "bold", color: "#37474f", fontSize: "1.1rem" },
    score: { color: "#1976d2", fontWeight: "bold", fontSize: "1.1rem" },
    btnContainer: {
      display: "flex",
      gap: "10px",
      justifyContent: "center",
      marginTop: "25px",
    },
    btn: {
      padding: "8px 16px",
      borderRadius: "8px",
      fontWeight: "bold",
      textTransform: "none",
    },
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>🏆 High Scores</h1>

      {scoresLoading && scores.length === 0 ? (
        <CircularProgress color="primary" />
      ) : scores.length > 0 ? (
        scores.map((score, index) => (
          <div
            key={index}
            style={{
              ...styles.scoreCard,
              ...(index % 2 === 0 ? { background: "#f9fbe7" } : {}),
            }}
          >
            <span style={styles.name}>
              {index + 1}. {score.name?.toUpperCase()}
            </span>
            <span style={styles.score}>{score.score}</span>
          </div>
        ))
      ) : (
        <p style={{ color: "#757575", fontSize: "1.1rem" }}>No scores yet!</p>
      )}

      <div style={styles.btnContainer}>
        <Button
          variant="contained"
          color="default"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/")}
          style={{ ...styles.btn, background: "#eeeeee" }}
        >
          Back
        </Button>

        {!reachedResultsEnd && (
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={handleLoadMore}
            style={{ ...styles.btn, background: "#42a5f5", color: "#fff" }}
          >
            Load More
          </Button>
        )}

        <Button
          variant="contained"
          color="secondary"
          startIcon={<RefreshIcon />}
          onClick={handleRefreshClick}
          style={{ ...styles.btn, background: "#ef5350", color: "#fff" }}
        >
          Refresh
        </Button>
      </div>
    </div>
  );
}

export default ScoresScreen;
