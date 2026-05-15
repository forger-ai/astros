# Astr-OS

Astrologia que vive en tu equipo. Tus diarios y tu carta no salen, ni siquiera para la IA.

Astr-OS calcula tu carta natal y los transitos del dia con calculo astronomico local (Swiss Ephemeris en modo Moshier, sin necesidad de archivos externos), te propone una reflexion corta cada manana, y guarda lo que escribis para que cada lectura sea cada vez mas afinada. La interpretacion la escribe el agente Codex provisto por Forger Desktop; los datos y el diario nunca salen del equipo.

## Stack

- Backend: Python 3.12 + FastAPI + SQLModel + Swiss Ephemeris (pyswisseph) + `uv`.
- Frontend: TypeScript + Vite + React + MUI.
- Storage: SQLite local en el workspace privado de la app.
- Narrativa: prompt templates de Forger Desktop (Codex), no usa OpenAI API key propia.

## Estructura

```text
astros/
  backend/
    src/app/
      main.py            # FastAPI entrypoint
      models.py          # SQLModel: BirthProfile, NatalChart, DailyReading, JournalEntry, Reflection
      ephemeris.py       # natal chart calc (planets, houses, aspects)
      transits.py        # today's planets vs natal placements
      geocoding.py       # Nominatim lookup + timezone resolution
      routers/           # FastAPI routers: profile, chart, daily, journal, reflection
    scripts/             # init_db, verify, recompute_chart
  frontend/
    src/
      App.tsx
      screens/           # SetupScreen, DailyScreen, scenes/*
      forger/bridge.ts   # window.forgerApp wrapper (Codex prompt templates)
      api/               # typed client per resource
  commons/               # vite-fastapi-sqlite-commons submodule
  manifest.json
```

## Flujo diario

1. **Cielo** - banner con 2-3 transitos relevantes para la carta del usuario.
2. **Sintonia** - parrafo corto que conecta los transitos con placements natales (tono coach).
3. **Pregunta** - una pregunta abierta para escribir 1-3 oraciones.
4. **Espejo** - si la persona escribio, Codex devuelve un eco que cruza el texto con entradas recientes y un placement.
5. **Cierre** - una palabra o intencion corta.

La narrativa de (2), (3), (5) sale de `daily_reading`. El espejo (4) sale de `daily_reflection`. Ambos templates estan declarados en `manifest.json`.

## Privacidad

- Sin API key propia. La app pide a Forger Desktop que invoque Codex.
- La carta natal y el diario viven en `~/Forger/apps/astros/data/astros.sqlite`.
- La app no lee archivos fuera de su workspace privado salvo que la persona los comparta explicitamente.

## Desarrollo

```bash
# Backend
cd backend
uv sync
uv run fastapi dev src/app/main.py --port 8000

# Frontend (otra terminal)
cd frontend
npm install
npm run dev -- --port 5184
```

El backend expone `/api/health`, `/api/profile`, `/api/chart`, `/api/daily/today`, `/api/journal`, `/api/reflection`.

## Release

Esta app se distribuye por release/tag a traves del flujo de la catalog Forger. Ver `scripts/package_app.sh`.
