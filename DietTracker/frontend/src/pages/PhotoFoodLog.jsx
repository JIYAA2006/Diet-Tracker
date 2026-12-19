
import React, { useState, useRef, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Camera, Upload, Sparkles, CheckCircle2, Loader2,
  Plus, ArrowLeft, X, RefreshCw, Search
} from "lucide-react";

const MEAL_TYPES = ["Breakfast", "Lunch", "Dinner", "Snacks"];

const MacroBadge = ({ icon, label, value, unit, color }) => (
  <div className={`flex flex-col items-center p-3 rounded-2xl ${color} gap-1`}>
    <span className="text-lg">{icon}</span>
    <span className="text-xs text-gray-500 font-medium">{label}</span>
    <span className="font-bold text-gray-800 text-sm">
      {value}
      <span className="text-xs font-normal ml-0.5">{unit}</span>
    </span>
  </div>
);

const PhotoFoodLog = () => {
  const [stage, setStage] = useState("upload");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [foodName, setFoodName] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [selectedMeal, setSelectedMeal] = useState("Lunch");
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleFile = (file) => {
    if (!file || !file.type.startsWith("image/")) {
      setError("Please upload a valid image file.");
      return;
    }

    setError("");
    setImageFile(file);

    const nameFromFile = file.name
      .replace(/\.[^.]+$/, "")
      .replace(/[-_]/g, " ");

    setFoodName(nameFromFile);

    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);

    setStage("preview");
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }, []);

  // const analyzeFood = async () => {
  //   if (!foodName.trim()) {
  //     setError("Please enter the food name.");
  //     return;
  //   }
  const analyzeFood = async () => {
  console.log("Analyze button clicked");

  if (!foodName.trim()) {
    setError("Please enter the food name.");
    return;
  }

    setStage("analyzing");
    setError("");

    try {
      const token = localStorage.getItem("token");

      const formData = new FormData();
      if (imageFile) formData.append("image", imageFile);
      formData.append("foodName", foodName);

      const response = await axios.post(
        "http://localhost:1001/api/food/analyzePhoto",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          }
        }
      );

      setAnalysisResult(response.data);
      setStage("results");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to analyze food. Please try again."
      );
      setStage("preview");
    }
  };

  const logFood = async () => {
    if (!analysisResult) return;

    setStage("logging");

    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:1001/api/food/createFood",
        {
          foodName: analysisResult.foodName,
          quantity,
          mealType: selectedMeal,
          nutritionInfo: {
            calories: analysisResult.nutrition.calories * quantity,
            protein_g: analysisResult.nutrition.protein_g * quantity,
            fat_total_g: analysisResult.nutrition.fat_total_g * quantity,
            carbohydrates_total_g:
              analysisResult.nutrition.carbohydrates_total_g * quantity,
            fiber_g: (analysisResult.nutrition.fiber_g || 0) * quantity,
            sugar_g: (analysisResult.nutrition.sugar_g || 0) * quantity,
            sodium_mg: (analysisResult.nutrition.sodium_mg || 0) * quantity,
            potassium_mg:
              (analysisResult.nutrition.potassium_mg || 0) * quantity,
            cholesterol_mg:
              (analysisResult.nutrition.cholesterol_mg || 0) * quantity,
            fat_saturated_g:
              (analysisResult.nutrition.fat_saturated_g || 0) * quantity,
            serving_size_grams: quantity
          }
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setStage("success");

    } catch {
      setError("Failed to log food. Please try again.");
      setStage("results");
    }
  };

  const reset = () => {
    setStage("upload");
    setImageFile(null);
    setImagePreview(null);
    setAnalysisResult(null);
    setFoodName("");
    setError("");
    setQuantity(1);
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">

      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-4">
        <button
          onClick={() => navigate("/foodLog")}
          className="p-2 hover:bg-gray-100 rounded-xl text-gray-500"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Camera className="w-5 h-5 text-green-600" />
            AI Food Logger
          </h1>
          <p className="text-xs text-gray-400">
            Upload a photo + enter food name to get instant nutrition
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-6">

        {/* Upload Stage */}
        {stage === "upload" && (
          <div className="space-y-6">

            <div
              onDrop={handleDrop}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-3xl p-16 flex flex-col items-center justify-center cursor-pointer ${
                isDragging
                  ? "border-green-500 bg-green-50"
                  : "border-gray-200 bg-white"
              }`}
            >
              <Camera className="w-12 h-12 text-green-500 mb-3" />

              <p className="text-lg font-semibold text-gray-800">
                Drop your food photo
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFile(e.target.files[0])}
              />
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 rounded-xl p-4 text-sm">
                {error}
              </div>
            )}
          </div>
        )}

        {/* Results Stage */}
        {stage === "results" && analysisResult && (
          <div className="space-y-5">

            <div className="bg-white rounded-3xl border border-gray-100">

              <div className="p-5">
                <p className="text-xs font-semibold text-gray-400 uppercase mb-3">
                  Nutrition per serving
                </p>

                <div className="grid grid-cols-4 gap-3">
                  <MacroBadge
                    icon="🔥"
                    label="Calories"
                    value={Math.round(analysisResult.nutrition.calories)}
                    unit="kcal"
                    color="bg-orange-50"
                  />
                  <MacroBadge
                    icon="🥩"
                    label="Protein"
                    value={Math.round(analysisResult.nutrition.protein_g)}
                    unit="g"
                    color="bg-red-50"
                  />
                  <MacroBadge
                    icon="🍞"
                    label="Carbs"
                    value={Math.round(
                      analysisResult.nutrition.carbohydrates_total_g
                    )}
                    unit="g"
                    color="bg-yellow-50"
                  />
                  <MacroBadge
                    icon="🥑"
                    label="Fat"
                    value={Math.round(analysisResult.nutrition.fat_total_g)}
                    unit="g"
                    color="bg-blue-50"
                  />
                </div>

                {/* Burn Calories */}
                {analysisResult?.burnActivities && (
                  <div className="mt-5 bg-gray-50 rounded-2xl p-4">
                    <p className="text-xs font-semibold text-gray-400 uppercase mb-3">
                      Burn These Calories
                    </p>

                    {analysisResult.burnActivities.map((item, index) => (
                      <div
                        key={index}
                        className="flex justify-between text-sm py-1"
                      >
                        <span>{item.activity}</span>
                        <span className="font-semibold">
                          {item.minutes} min
                        </span>
                      </div>
                    ))}
                  </div>
                )}

              </div>
            </div>

            {/* Log Button */}
            <button
              onClick={logFood}
              className="w-full bg-green-600 text-white py-3 rounded-xl"
            >
              Log {selectedMeal}
            </button>

          </div>
        )}

      </div>
    </div>
  );
};

export default PhotoFoodLog;