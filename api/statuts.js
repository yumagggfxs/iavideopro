
export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Méthode non autorisée"
    });
  }

  const access = process.env.VYRA_ACCESS_CODE;

  if (!access || req.headers["x-vyra-access-code"] !== access) {
    return res.status(401).json({
      error: "Code d'accès incorrect"
    });
  }

  const apiKey = process.env.KLING_API_KEY;
  const id = req.query.id;

  if (!apiKey) {
    return res.status(500).json({
      error: "Clé API Kling absente"
    });
  }

  if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    return res.status(400).json({
      error: "Identifiant de tâche invalide"
    });
  }

  try {
    const response = await fetch(
      "https://api-singapore.klingai.com/tasks?task_ids=" +
      encodeURIComponent(id),
      {
        method: "GET",
        headers: {
          "Authorization": "Bearer " + apiKey,
          "Content-Type": "application/json"
        }
      }
    );

    const result = await response.json();

    if (!response.ok || result.code !== 0) {
      return res.status(502).json({
        error: result.message || "Erreur de vérification Kling"
      });
    }

    const task = result.data?.[0];

    if (!task) {
      return res.status(404).json({
        error: "Vidéo introuvable"
      });
    }

    const output = (task.outputs || []).find(
      item => item.type === "video"
    );

    return res.status(200).json({
      status: task.status,
      message: task.message || "",
      videoUrl:
        task.status === "succeeded"
          ? output?.url || null
          : null
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: "Erreur pendant la vérification"
    });
  }
}
