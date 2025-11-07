import React, { useState, useEffect, useCallback } from "react";
import { styled } from "@mui/material/styles";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Avatar from "@mui/material/Avatar";
import Container from "@mui/material/Container";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardActionArea from "@mui/material/CardActionArea";
import CardMedia from "@mui/material/CardMedia";
import Grid from "@mui/material/Grid";
import TableContainer from "@mui/material/TableContainer";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import ClearIcon from "@mui/icons-material/Clear";
import { useDropzone } from "react-dropzone";
import axios from "axios";
import cblogo from "./cblogo.PNG";
import bgImage from "./bg.png";

// Styled Button
const ColorButton = styled(Button)(({ theme }) => ({
  color: theme.palette.getContrastText("#fff"),
  backgroundColor: "#fff",
  "&:hover": {
    backgroundColor: "#ffffff7a",
  },
}));

// Dropzone component
const MyDropzone = ({ onSelectFile }) => {
  const onDrop = useCallback(
    (acceptedFiles) => {
      onSelectFile(acceptedFiles);
    },
    [onSelectFile]
  );

  const { getRootProps, getInputProps } = useDropzone({
    accept: { "image/*": [] },
    onDrop,
  });

  return (
    <div
      {...getRootProps()}
      style={{
        border: "2px dashed gray",
        padding: "20px",
        borderRadius: "10px",
        textAlign: "center",
      }}
    >
      <input {...getInputProps()} />
      <p>Drag & drop an image of a potato plant leaf here, or click to select file</p>
    </div>
  );
};

export const ImageUpload = () => {
  const [selectedFile, setSelectedFile] = useState();
  const [preview, setPreview] = useState();
  const [data, setData] = useState();
  const [image, setImage] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  let confidence = 0;

  const sendFile = async () => {
    if (image && selectedFile) {
      const formData = new FormData();
      formData.append("file", selectedFile);
      try {
        const res = await axios.post(import.meta.env.VITE_API_URL, formData);
        if (res.status === 200) setData(res.data);
      } catch (err) {
        console.error(err);
      }
      setIsLoading(false);
    }
  };

  const clearData = () => {
    setData(null);
    setImage(false);
    setSelectedFile(null);
    setPreview(null);
  };

  useEffect(() => {
    if (!selectedFile) {
      setPreview(undefined);
      return;
    }
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreview(objectUrl);
  }, [selectedFile]);

  useEffect(() => {
    if (!preview) return;
    setIsLoading(true);
    sendFile();
  }, [preview]);

  const onSelectFile = (files) => {
    if (!files || files.length === 0) {
      setSelectedFile(undefined);
      setImage(false);
      setData(undefined);
      return;
    }
    setSelectedFile(files[0]);
    setData(undefined);
    setImage(true);
  };

  if (data) confidence = (parseFloat(data.confidence) * 100).toFixed(2);

  return (
    <>
      <AppBar position="static" sx={{ background: "#be6a77", boxShadow: "none", color: "white" }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            CodeBasics: Potato Disease Classification
          </Typography>
          <Avatar src={cblogo} />
        </Toolbar>
      </AppBar>

      <Container
        maxWidth={false}
        disableGutters
        sx={{
          backgroundImage: `url(${bgImage})`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
          backgroundSize: "cover",
          height: "93vh",
          mt: "8px",
        }}
      >
        <Grid container justifyContent="center" alignItems="center" spacing={2} sx={{ pt: "4em", px: 1 }}>
          <Grid item xs={12}>
            <Card
              sx={{
                maxWidth: 400,
                margin: "auto",
                height: image ? 500 : "auto",
                backgroundColor: "transparent",
                boxShadow: image ? "0px 9px 70px rgba(0,0,0,0.3)" : "none",
                borderRadius: "15px",
              }}
            >
              {!image && (
                <CardContent>
                  <MyDropzone onSelectFile={onSelectFile} />
                </CardContent>
              )}

              {image && preview && (
                <CardActionArea>
                  <CardMedia component="img" image={preview} title="Preview" sx={{ height: 400 }} />
                </CardActionArea>
              )}

              {data && (
                <CardContent
                  sx={{
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    backgroundColor: "white",
                    borderRadius: "0 0 15px 15px",
                    px: 3,
                    py: 2,
                  }}
                >
                  <Typography variant="h6" sx={{ fontWeight: "bold", color: "#333" }}>
                    Label: <span style={{ color: "#be6a77" }}>{data.class}</span>
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: "bold", color: "#333" }}>
                    Confidence: <span style={{ color: "#be6a77" }}>{confidence}%</span>
                  </Typography>
                </CardContent>
              )}


              {isLoading && (
                <CardContent sx={{ display: "flex", flexDirection: "column", alignItems: "center", backgroundColor: "white" }}>
                  <CircularProgress sx={{ color: "#be6a77 !important" }} />
                  <Typography variant="h6">Processing</Typography>
                </CardContent>
              )}
            </Card>
          </Grid>

          {data && (
            <Grid item sx={{ maxWidth: "416px", width: "100%" }}>
              <ColorButton variant="contained" size="large" startIcon={<ClearIcon fontSize="large" />} onClick={clearData}>
                Clear
              </ColorButton>
            </Grid>
          )}
        </Grid>
      </Container>
    </>
  );
};
