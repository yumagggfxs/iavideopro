
export default async function handler(req, res) {
  // Autoriser uniquement les requêtes POST
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      error: "Méthode non autorisée"
    });
  }

  try {
    // =====================================
    // CONFIGURATION DE VYRA AI STUDIO
    // =====================================

    // Colle ta véritable clé API Kling ici
    const apiKey = "api-key-kling-jurKhciqx19y628jWU_NZtcGMO8cf32BrG-9_WeuJyM";

    // Code d'accès à ton application
    const accessCode = "ESPOIR";

    // Vérification du code d'accès
    const userCode = req.headers["x-vyra-access-code"];

    if (userCode !== accessCode) {
      return res.status(401).json({
        success: false,
        error: "Code d'accès incorrect"
      });
    }

    if (!apiKey || apiKey === "api-key-kling-jurKhciqx19y628jWU_NZtcGMO8cf32BrG-9_WeuJyM") {
      return res.status(500).json({
        success: false,
        error: "Clé API Kling non configurée"
      });
    }

    // =====================================
    // RÉCUPÉRATION DES PARAMÈTRES
    // =====================================

    const {
      prompt,
      duration = 10,
      resolution = "1080p",
      aspect_ratio = "9:16",
      audio = "on",
      dynamic_range = "sdr"
    } = req.body || {};

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        error: "Veuillez saisir une description vidéo."
      });
    }

    const allowedDurations = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30];

    const allowedResolutions = ["720p", "1080p", "4k"];
    const allowedRatios = ["21:9", "16:9", "9:16", "1:1", "4:3", "3:4"];
    const allowedAudio = ["on", "off"];
    const allowedRanges = ["sdr", "hdr"];

    if (!allowedDurations.includes(Number(duration))) {
      return res.status(400).json({
        success: false,
        error: "Durée non valide."
      });
    }

    if (!allowedResolutions.includes(resolution)) {
      return res.status(400).json({
        success: false,
        error: "Résolution non valide."
      });
    }

    if (!allowedRatios.includes(aspect_ratio)) {
      return res.status(400).json({
        success: false,
        error: "Format vidéo non valide."
      });
    }

    if (!allowedAudio.includes(audio)) {
      return res.status(400).json({
        success: false,
        error: "Paramètre audio non valide."
      });
    }

    if (!allowedRanges.includes(dynamic_range)) {
      return res.status(400).json({
        success: false,
        error: "Plage dynamique non valide."
      });
    }

    // =====================================
    // ENVOI À KLING AI
    // =====================================

    const response = await fetch(
      "https://api-singapore.klingai.com/text-to-video/kling-4.0",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          settings: {
            duration: Number(duration),
            resolution,
            aspect_ratio,
            audio,
            dynamic_range
          },
          options: {
            watermark_info: {
              enabled: false
            }
          }
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        error: result.message || result.error || "Erreur de génération Kling",
        details: result
      });
    }

    const taskId = result?.data?.id;

    if (!taskId) {
      return res.status(502).json({
        success: false,
        error: "Kling n'a pas retourné d'identifiant de génération.",
        details: result
      });
    }

    // =====================================
    // RÉSULTAT
    // =====================================

    return res.status(200).json({
      success: true,
      message: "Génération vidéo lancée avec succès.",
      taskId
    });

  } catch (error) {
    console.error("VYRA GENERATE ERROR:", error);

    return res.status(500).json({
      success: false,
      error: "Une erreur est survenue lors de la génération.",
      details: error.message
    });
  }
}
