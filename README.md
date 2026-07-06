# Competitor & Market Research Assistant

A Google-tools-based MVP for organizing competitor research, generating Gemini-assisted business analyst outputs, and syncing structured records to BigQuery for Looker Studio reporting.

## Features

- Create, view, and delete research projects.
- Add, edit, and delete manually researched competitors.
- Compare competitors across customer segment, pricing, features, strengths, weaknesses, and positioning.
- Generate Gemini-powered competitor summaries, SWOT-style insights, opportunity scores, comparison matrices, and stakeholder research briefs.
- Save AI outputs in Firestore.
- Sync project data from Firestore to BigQuery tables.
- Copy, download Markdown, or print the final research brief.
- Seed a sample AI website builder market research project.

## Google Tools Used

- Firebase Firestore for project, competitor, and AI output storage.
- Google AI Studio / Gemini API for analyst summaries and research briefs.
- BigQuery for analytics-ready reporting tables.
- Looker Studio as the intended dashboard/reporting layer.
- Cloud Run as the documented deployment target.

## Required Google Cloud APIs

Enable these APIs in the target Google Cloud project:

- Firestore API
- BigQuery API
- Gemini API / Generative Language API
- Cloud Run Admin API
- Cloud Build API
- Artifact Registry API

## Environment Variables

Copy `.env.example` to `.env.local` for local development.

```bash
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.0-flash
GOOGLE_CLOUD_PROJECT=your_project_id
BIGQUERY_DATASET=market_research
FIREBASE_PROJECT_ID=your_firebase_project_id
GOOGLE_APPLICATION_CREDENTIALS=path_to_service_account_json
```

The service account should have access to Firestore and BigQuery. For local development, keep the JSON credentials file outside Git.

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Run checks:

```bash
npm run typecheck
npm run lint
npm run build
```

## Firestore Setup

1. Create or select a Firebase project backed by the same Google Cloud project.
2. Enable Firestore in native mode.
3. Create a service account with Firestore permissions.
4. Download the service account JSON and point `GOOGLE_APPLICATION_CREDENTIALS` to it.

Firestore structure:

```text
projects/{projectId}
projects/{projectId}/competitors/{competitorId}
projects/{projectId}/aiOutputs/{outputId}
```

## Seed Sample Data

After configuring Firestore credentials:

```bash
npm run seed
```

This creates the sample project `AI Website Builder Market Research` with Wix ADI, Framer AI, Durable AI, and Webflow. All seed competitor details are marked as sample data and should be replaced with verified research.

## BigQuery Setup

Set `GOOGLE_CLOUD_PROJECT` and optionally `BIGQUERY_DATASET`. The app creates the dataset and tables during sync if they do not exist.

Default dataset:

```text
market_research
```

Tables:

- `projects`
- `competitors`
- `ai_outputs`
- `opportunity_scores`

Use the `Sync Project to BigQuery` button inside a project workspace to export Firestore records into BigQuery.

## Looker Studio Setup

1. Open Looker Studio.
2. Create a new report.
3. Add a BigQuery data source.
4. Select the configured project, `market_research` dataset, and the tables created by the app.
5. Build dashboard pages for:
   - Total competitors analyzed
   - Average opportunity score
   - Competitor count by pricing model
   - Competitor count by target customer segment
   - Top competitors by opportunity score
   - Most common strengths
   - Most common weaknesses
   - Feature comparison summary

The MVP prepares the BigQuery tables and documents the reporting model. It does not automate Looker Studio UI creation.

## Gemini Setup

Create a Gemini API key in Google AI Studio and set `GEMINI_API_KEY`. Gemini is only called from server-side API routes, so the key is never exposed to browser code. `GEMINI_MODEL` is optional; if it is omitted, the app tries current Flash models and falls back to the API model list.

Prompt rules used by the app:

- Use only user-entered or seeded research data.
- Do not invent facts, competitors, prices, or claims.
- Say `Not enough information provided.` when data is missing.
- Return structured, business-friendly outputs.
- Remind users to review AI-generated insights before stakeholder use.

## Cloud Run Deployment

Build and deploy with Docker:

```bash
gcloud builds submit --tag gcr.io/PROJECT_ID/competitor-research-assistant
gcloud run deploy competitor-research-assistant \
  --image gcr.io/PROJECT_ID/competitor-research-assistant \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars GOOGLE_CLOUD_PROJECT=PROJECT_ID,BIGQUERY_DATASET=market_research,FIREBASE_PROJECT_ID=PROJECT_ID,GEMINI_API_KEY=YOUR_KEY
```

For production, store `GEMINI_API_KEY` in Secret Manager and mount it as an environment variable instead of passing it directly.

## Known Limitations

- No authentication or multi-user collaboration.
- No live web scraping.
- No automated Looker Studio report creation.
- No file upload for research notes.
- BigQuery sync is project-scoped and intended for MVP reporting workflows.
- AI output quality depends on the completeness and accuracy of manually entered research.

## Future Improvements

- Add Firebase Authentication.
- Add research note uploads with Cloud Storage.
- Add source link tracking and confidence levels.
- Add version history for research briefs.
- Add Looker Studio template documentation with screenshots.
- Add live web search integration after manual-research MVP validation.
- Add richer automated tests with mocked Google clients.
