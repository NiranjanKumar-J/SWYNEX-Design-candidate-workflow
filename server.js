const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const {
  loadApplications,
  validateApplications,
  updateApplicationStatus
} = require("./workflow/workflow-engine");

const PORT = 3000;
const DEMO_DIR = path.join(__dirname, "demo");

// Load and validate supplied data
let applications = loadApplications();
validateApplications(applications);

// JSON response helper
function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8"
  });

  res.end(JSON.stringify(data));
}

// Read incoming JSON request
async function readBody(req) {
  let body = "";

  for await (const chunk of req) {
    body += chunk;

    if (body.length > 10000) {
      throw new Error("Request body too large.");
    }
  }

  return JSON.parse(body);
}

// Static frontend files
const staticFiles = {
  "/": ["index.html", "text/html"],
  "/style.css": ["style.css", "text/css"],
  "/app.js": ["app.js", "application/javascript"]
};

// Create server
const server = http.createServer(async (req, res) => {
  const pathname = new URL(
    req.url,
    "http://localhost"
  ).pathname;

  try {
    // Get all applications
    if (
      req.method === "GET" &&
      pathname === "/api/applications"
    ) {
      return sendJSON(res, 200, applications);
    }

    // Dashboard statistics
    if (
      req.method === "GET" &&
      pathname === "/api/stats"
    ) {
      const stats = {
        total: applications.length,
        pending: applications.filter(
          (app) => app.status === "pending"
        ).length,
        open: applications.filter(
          (app) => app.status === "open"
        ).length,
        closed: applications.filter(
          (app) => app.status === "closed"
        ).length
      };

      return sendJSON(res, 200, stats);
    }

    // Update application status
    const match = pathname.match(
      /^\/api\/applications\/([^/]+)\/status$/
    );

    if (req.method === "PATCH" && match) {
      const id = match[1];
      const body = await readBody(req);

      const index = applications.findIndex(
        (app) => app.application_id === id
      );

      if (index === -1) {
        return sendJSON(res, 404, {
          message: "Application not found."
        });
      }

      if (
        !body ||
        !["pending", "open", "closed"].includes(body.status)
      ) {
        return sendJSON(res, 400, {
          message: "Invalid application status."
        });
      }

      try {
        const updated = updateApplicationStatus(
          applications[index],
          body.status
        );

        applications[index] = updated;

        return sendJSON(res, 200, {
          message: "Application updated successfully.",
          application: updated
        });

      } catch (error) {
        return sendJSON(res, 403, {
          message: error.message
        });
      }
    }

    // Reset demonstration data
    if (
      req.method === "POST" &&
      pathname === "/api/reset"
    ) {
      applications = loadApplications();

      return sendJSON(res, 200, {
        message: "Demo reset successfully."
      });
    }

    // Serve frontend files
    if (
      req.method === "GET" &&
      Object.hasOwn(staticFiles, pathname)
    ) {
      const [filename, contentType] =
        staticFiles[pathname];

      const file = fs.readFileSync(
        path.join(DEMO_DIR, filename)
      );

      res.writeHead(200, {
        "Content-Type": `${contentType}; charset=utf-8`
      });

      return res.end(file);
    }

    return sendJSON(res, 404, {
      message: "Route not found."
    });

  } catch (error) {
    console.error(error.message);

    return sendJSON(
      res,
      error instanceof SyntaxError ? 400 : 500,
      {
        message: "Unable to process the request."
      }
    );
  }
});

// Start local server
server.listen(PORT, "127.0.0.1", () => {
  console.log("-------------------------------------");
  console.log("SWYNEX RECRUITMENT PORTAL");
  console.log("Task 01 - Candidate Workflow Demo");
  console.log("-------------------------------------");
  console.log(`Applications loaded: ${applications.length}`);
  console.log(`Server: http://localhost:${PORT}`);
  console.log("Server is running successfully.");
});
