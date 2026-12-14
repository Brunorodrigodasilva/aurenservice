import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ArrowLeft,
  Car,
  CheckCircle2,
  Clock3,
  Crosshair,
  Loader2,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  RefreshCw,
  Star,
  XCircle,
} from "lucide-react";

import type { LatLng } from "./figma/serviceTracking";

/* ============================================================================
   TIPOS
============================================================================ */

type ServiceStatus =
  | "searching"
  | "accepted"
  | "onTheWay"
  | "arrived"
  | "inProgress"
  | "finished";

export type ClientTrackingScreenProps = {
  onBack: () => void;

  serviceLocation?: LatLng;
  serviceAddress?: string;

  providerName?: string;
  providerCategory?: string;
  providerPhoto?: string;
  providerRating?: number;

  providerLocation?: LatLng;
  providerSharingLocation?: boolean;

  serviceStatus?: ServiceStatus;
};

/* ============================================================================
   GOOGLE MAPS
============================================================================ */

declare global {
  interface Window {
    google?: any;
  }
}

/* ============================================================================
   CONFIGURAÇÃO
============================================================================ */

/*
 * COLOQUE SUA CHAVE REAL AQUI.
 *
 * IMPORTANTE:
 * Para produção, o ideal é restringir a chave no Google Cloud.
 */
const GOOGLE_MAPS_API_KEY = "SUA_GOOGLE_MAPS_API_KEY";

/*
 * O AdvancedMarkerElement exige Map ID.
 *
 * O DEMO_MAP_ID funciona para desenvolvimento.
 * Depois substitua pelo seu próprio Map ID.
 */
const GOOGLE_MAPS_MAP_ID = "DEMO_MAP_ID";

/* ============================================================================
   LOCALIZAÇÕES PADRÃO
============================================================================ */

const DEFAULT_SERVICE_LOCATION: LatLng = {
  lat: -27.5954,
  lng: -48.548,
};

const DEFAULT_PROVIDER_LOCATION: LatLng = {
  lat: -27.586,
  lng: -48.557,
};

/* ============================================================================
   LOADER GOOGLE MAPS
============================================================================ */

let googleMapsLoaderPromise: Promise<any> | null = null;

function loadGoogleMaps(): Promise<any> {
  if (
    typeof window !== "undefined" &&
    window.google?.maps?.importLibrary
  ) {
    return Promise.resolve(window.google.maps);
  }

  if (googleMapsLoaderPromise) {
    return googleMapsLoaderPromise;
  }

  if (
    !GOOGLE_MAPS_API_KEY ||
    GOOGLE_MAPS_API_KEY === "SUA_GOOGLE_MAPS_API_KEY"
  ) {
    return Promise.reject(
      new Error(
        "Configure sua Google Maps API Key em ClientTrackingScreen.tsx.",
      ),
    );
  }

  googleMapsLoaderPromise = new Promise<any>((resolve, reject) => {
    const existingScript = document.querySelector(
      'script[src*="maps.googleapis.com/maps/api/js"]',
    ) as HTMLScriptElement | null;

    if (existingScript) {
      if (window.google?.maps?.importLibrary) {
        resolve(window.google.maps);
        return;
      }

      const handleLoad = () => {
        if (window.google?.maps?.importLibrary) {
          resolve(window.google.maps);
        } else {
          reject(
            new Error(
              "Google Maps carregou, mas a API não ficou disponível.",
            ),
          );
        }
      };

      const handleError = () => {
        reject(
          new Error("Não foi possível carregar o Google Maps."),
        );
      };

      existingScript.addEventListener("load", handleLoad, {
        once: true,
      });

      existingScript.addEventListener("error", handleError, {
        once: true,
      });

      return;
    }

    const script = document.createElement("script");

    script.async = true;
    script.defer = true;

    script.src =
      `https://maps.googleapis.com/maps/api/js` +
      `?key=${encodeURIComponent(GOOGLE_MAPS_API_KEY)}` +
      `&v=weekly`;

    script.onload = () => {
      if (window.google?.maps?.importLibrary) {
        resolve(window.google.maps);
      } else {
        reject(
          new Error(
            "Google Maps foi carregado, mas importLibrary não está disponível.",
          ),
        );
      }
    };

    script.onerror = () => {
      reject(
        new Error("Falha ao carregar o Google Maps."),
      );
    };

    document.head.appendChild(script);
  }).catch((error) => {
    googleMapsLoaderPromise = null;
    throw error;
  });

  return googleMapsLoaderPromise;
}

/* ============================================================================
   FORMATADORES
============================================================================ */

function formatDistance(
  meters: number | null,
): string {
  if (
    meters === null ||
    !Number.isFinite(meters)
  ) {
    return "—";
  }

  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }

  return `${(
    meters / 1000
  ).toFixed(meters >= 10000 ? 0 : 1)} km`;
}

function formatDuration(
  milliseconds: number | null,
): string {
  if (
    milliseconds === null ||
    !Number.isFinite(milliseconds)
  ) {
    return "—";
  }

  const totalMinutes = Math.max(
    1,
    Math.round(milliseconds / 60000),
  );

  if (totalMinutes < 60) {
    return `${totalMinutes} min`;
  }

  const hours = Math.floor(
    totalMinutes / 60,
  );

  const minutes =
    totalMinutes % 60;

  if (minutes === 0) {
    return `${hours} h`;
  }

  return `${hours} h ${minutes} min`;
}

/* ============================================================================
   MARCADORES
============================================================================ */

function createMarkerElement(
  type: "provider" | "destination" | "client",
  label?: string,
): HTMLDivElement {
  const wrapper = document.createElement("div");

  wrapper.style.position = "relative";
  wrapper.style.display = "flex";
  wrapper.style.flexDirection = "column";
  wrapper.style.alignItems = "center";
  wrapper.style.pointerEvents = "none";

  /* ------------------------------------------------------------------------
     PRESTADOR
  ------------------------------------------------------------------------ */

  if (type === "provider") {
    const pulse = document.createElement("div");

    pulse.style.position = "absolute";
    pulse.style.width = "58px";
    pulse.style.height = "58px";
    pulse.style.borderRadius = "999px";
    pulse.style.background =
      "rgba(37, 99, 235, 0.18)";
    pulse.style.animation =
      "aurenGpsPulse 1.8s ease-out infinite";

    wrapper.appendChild(pulse);

    const marker = document.createElement("div");

    marker.style.position = "relative";
    marker.style.width = "48px";
    marker.style.height = "48px";
    marker.style.borderRadius = "16px";
    marker.style.background = "#FFFFFF";
    marker.style.border = "3px solid #2563EB";
    marker.style.boxShadow =
      "0 6px 22px rgba(15,42,107,.28)";
    marker.style.display = "flex";
    marker.style.alignItems = "center";
    marker.style.justifyContent = "center";
    marker.style.fontSize = "21px";

    marker.innerHTML = "🚗";

    wrapper.appendChild(marker);
  }

  /* ------------------------------------------------------------------------
     DESTINO
  ------------------------------------------------------------------------ */

  if (type === "destination") {
    const marker = document.createElement("div");

    marker.style.width = "46px";
    marker.style.height = "46px";
    marker.style.borderRadius = "999px";
    marker.style.background = "#EF4444";
    marker.style.border = "4px solid #FFFFFF";
    marker.style.boxShadow =
      "0 6px 20px rgba(15,23,42,.25)";
    marker.style.display = "flex";
    marker.style.alignItems = "center";
    marker.style.justifyContent = "center";

    marker.innerHTML =
      '<span style="font-size:20px;">📍</span>';

    wrapper.appendChild(marker);
  }

  /* ------------------------------------------------------------------------
     CLIENTE
  ------------------------------------------------------------------------ */

  if (type === "client") {
    const marker = document.createElement("div");

    marker.style.width = "24px";
    marker.style.height = "24px";
    marker.style.borderRadius = "999px";
    marker.style.background = "#2563EB";
    marker.style.border = "5px solid #FFFFFF";
    marker.style.boxShadow =
      "0 4px 15px rgba(37,99,235,.35)";

    wrapper.appendChild(marker);
  }

  /* ------------------------------------------------------------------------
     LABEL
  ------------------------------------------------------------------------ */

  if (label) {
    const text = document.createElement("div");

    text.style.marginTop = "5px";
    text.style.background = "#FFFFFF";
    text.style.padding = "4px 8px";
    text.style.borderRadius = "999px";
    text.style.boxShadow =
      "0 4px 14px rgba(15,23,42,.12)";
    text.style.font =
      "700 10px Inter, sans-serif";
    text.style.color = "#0F172A";
    text.style.whiteSpace = "nowrap";

    text.textContent = label;

    wrapper.appendChild(text);
  }

  return wrapper;
}

/* ============================================================================
   COMPONENTE
============================================================================ */

export default function ClientTrackingScreen({
  onBack,

  serviceLocation = DEFAULT_SERVICE_LOCATION,

  serviceAddress = "Local do serviço",

  providerName = "João Silva",

  providerCategory = "Eletricista",

  providerPhoto = "",

  providerRating = 4.9,

  providerLocation = DEFAULT_PROVIDER_LOCATION,

  providerSharingLocation = false,

  serviceStatus = "accepted",
}: ClientTrackingScreenProps) {
  /* ==========================================================================
     REFS
  ========================================================================== */

  const mapContainerRef =
    useRef<HTMLDivElement | null>(null);

  const mapRef =
    useRef<any>(null);

  const providerMarkerRef =
    useRef<any>(null);

  const destinationMarkerRef =
    useRef<any>(null);

  const clientMarkerRef =
    useRef<any>(null);

  const routePolylinesRef =
    useRef<any[]>([]);

  const watchIdRef =
    useRef<number | null>(null);

  const isMountedRef =
    useRef(true);

  /* ==========================================================================
     ESTADOS
  ========================================================================== */

  const [mapReady, setMapReady] =
    useState(false);

  const [mapError, setMapError] =
    useState<string | null>(null);

  const [clientPosition, setClientPosition] =
    useState<LatLng | null>(null);

  const [
    currentProviderPosition,
    setCurrentProviderPosition,
  ] = useState<LatLng>(
    providerLocation,
  );

  const [distanceMeters, setDistanceMeters] =
    useState<number | null>(null);

  const [durationMillis, setDurationMillis] =
    useState<number | null>(null);

  const [isRouteLoading, setIsRouteLoading] =
    useState(false);

  const [routeError, setRouteError] =
    useState<string | null>(null);

  const [
    showClientLocationMessage,
    setShowClientLocationMessage,
  ] = useState(false);

  const [isMapCentered, setIsMapCentered] =
    useState(true);

  /* ==========================================================================
     MONTAGEM
  ========================================================================== */

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  /* ==========================================================================
     GPS DO CLIENTE
  ========================================================================== */

  useEffect(() => {
    if (typeof navigator === "undefined") {
      return;
    }

    if (!navigator.geolocation) {
      setShowClientLocationMessage(true);
      return;
    }

    const handleSuccess = (
      position: GeolocationPosition,
    ) => {
      if (!isMountedRef.current) {
        return;
      }

      const nextPosition: LatLng = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };

      setClientPosition(nextPosition);
      setShowClientLocationMessage(false);
    };

    const handleError = (
      error: GeolocationPositionError,
    ) => {
      if (!isMountedRef.current) {
        return;
      }

      setShowClientLocationMessage(true);

      console.warn(
        "AurenService GPS:",
        error.message,
      );
    };

    navigator.geolocation.getCurrentPosition(
      handleSuccess,
      handleError,
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 5000,
      },
    );

    watchIdRef.current =
      navigator.geolocation.watchPosition(
        handleSuccess,
        handleError,
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 3000,
        },
      );

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(
          watchIdRef.current,
        );

        watchIdRef.current = null;
      }
    };
  }, []);

  /* ==========================================================================
     GOOGLE MAPS
  ========================================================================== */

  useEffect(() => {
    let cancelled = false;

    async function initializeMap() {
      try {
        setMapError(null);

        const maps = await loadGoogleMaps();

        if (
          cancelled ||
          !mapContainerRef.current
        ) {
          return;
        }

        const { Map } =
          await maps.importLibrary("maps");

        const { AdvancedMarkerElement } =
          await maps.importLibrary("marker");

        if (
          cancelled ||
          !mapContainerRef.current
        ) {
          return;
        }

        const initialCenter =
          providerSharingLocation
            ? providerLocation
            : serviceLocation;

        const map = new Map(
          mapContainerRef.current,
          {
            center: initialCenter,

            zoom: 14,

            mapId: GOOGLE_MAPS_MAP_ID,

            disableDefaultUI: true,

            mapTypeControl: false,

            streetViewControl: false,

            fullscreenControl: false,

            clickableIcons: false,

            gestureHandling: "greedy",
          },
        );

        mapRef.current = map;

        /* --------------------------------------------------------------------
           DESTINO
        -------------------------------------------------------------------- */

        const destinationContent =
          createMarkerElement(
            "destination",
            "Local do serviço",
          );

        destinationMarkerRef.current =
          new AdvancedMarkerElement({
            map,
            position: serviceLocation,
            title: "Local do serviço",
            content: destinationContent,
          });

        /* --------------------------------------------------------------------
           PRESTADOR
        -------------------------------------------------------------------- */

        if (providerSharingLocation) {
          const providerContent =
            createMarkerElement(
              "provider",
              providerName,
            );

          providerMarkerRef.current =
            new AdvancedMarkerElement({
              map,
              position: providerLocation,
              title: providerName,
              content: providerContent,
            });
        }

        /* --------------------------------------------------------------------
           MOVIMENTO DO MAPA
        -------------------------------------------------------------------- */

        map.addListener(
          "dragstart",
          () => {
            if (isMountedRef.current) {
              setIsMapCentered(false);
            }
          },
        );

        if (!cancelled) {
          setMapReady(true);
        }
      } catch (error) {
        console.error(
          "AurenService Google Maps:",
          error,
        );

        if (!cancelled) {
          setMapError(
            error instanceof Error
              ? error.message
              : "Não foi possível carregar o Google Maps.",
          );
        }
      }
    }

    void initializeMap();

    return () => {
      cancelled = true;

      if (providerMarkerRef.current) {
        providerMarkerRef.current.map = null;
        providerMarkerRef.current = null;
      }

      if (destinationMarkerRef.current) {
        destinationMarkerRef.current.map = null;
        destinationMarkerRef.current = null;
      }

      if (clientMarkerRef.current) {
        clientMarkerRef.current.map = null;
        clientMarkerRef.current = null;
      }

      routePolylinesRef.current.forEach(
        (polyline) => {
          try {
            polyline.setMap(null);
          } catch {
            // limpeza
          }
        },
      );

      routePolylinesRef.current = [];

      mapRef.current = null;
    };
  }, []);

  /* ==========================================================================
     ATUALIZAÇÃO DA POSIÇÃO DO PRESTADOR
  ========================================================================== */

  useEffect(() => {
    const nextPosition: LatLng = {
      lat: providerLocation.lat,
      lng: providerLocation.lng,
    };

    setCurrentProviderPosition(nextPosition);

    if (providerMarkerRef.current) {
      providerMarkerRef.current.position =
        nextPosition;
    }
  }, [
    providerLocation.lat,
    providerLocation.lng,
  ]);

  /* ========================================================================== 
     EXIBE O PRESTADOR SOMENTE DEPOIS QUE ELE INICIAR O ATENDIMENTO
  ========================================================================== */

  useEffect(() => {
    if (
      !mapReady ||
      !mapRef.current ||
      !window.google?.maps?.importLibrary
    ) {
      return;
    }

    let cancelled = false;

    async function syncProviderMarker() {
      if (!providerSharingLocation) {
        if (providerMarkerRef.current) {
          providerMarkerRef.current.map = null;
          providerMarkerRef.current = null;
        }

        routePolylinesRef.current.forEach((polyline) => {
          try {
            polyline.setMap(null);
          } catch {
            // limpeza
          }
        });

        routePolylinesRef.current = [];
        setDistanceMeters(null);
        setDurationMillis(null);
        setRouteError(null);
        mapRef.current.setCenter(serviceLocation);
        return;
      }

      const { AdvancedMarkerElement } =
        await window.google.maps.importLibrary("marker");

      if (cancelled || !mapRef.current) {
        return;
      }

      if (!providerMarkerRef.current) {
        providerMarkerRef.current = new AdvancedMarkerElement({
          map: mapRef.current,
          position: currentProviderPosition,
          title: providerName,
          content: createMarkerElement("provider", providerName),
        });
      } else {
        providerMarkerRef.current.map = mapRef.current;
        providerMarkerRef.current.position = currentProviderPosition;
      }
    }

    void syncProviderMarker();

    return () => {
      cancelled = true;
    };
  }, [
    currentProviderPosition,
    mapReady,
    providerName,
    providerSharingLocation,
    serviceLocation,
  ]);

  /* ==========================================================================
     MARCADOR DO CLIENTE
  ========================================================================== */

  useEffect(() => {
    if (
      !mapRef.current ||
      !clientPosition ||
      !window.google?.maps?.importLibrary
    ) {
      return;
    }

    let cancelled = false;

    async function updateClientMarker() {
      try {
        const { AdvancedMarkerElement } =
          await window.google.maps.importLibrary(
            "marker",
          );

        if (
          cancelled ||
          !mapRef.current
        ) {
          return;
        }

        if (!clientMarkerRef.current) {
          const content =
            createMarkerElement(
              "client",
              "Você",
            );

          clientMarkerRef.current =
            new AdvancedMarkerElement({
              map: mapRef.current,
              position: clientPosition,
              title: "Sua localização",
              content,
            });
        } else {
          clientMarkerRef.current.position =
            clientPosition;
        }
      } catch (error) {
        console.warn(
          "AurenService: erro ao atualizar localização do cliente.",
          error,
        );
      }
    }

    void updateClientMarker();

    return () => {
      cancelled = true;
    };
  }, [
    clientPosition?.lat,
    clientPosition?.lng,
  ]);

  /* ==========================================================================
     CALCULAR ROTA
  ========================================================================== */

  const calculateRoute =
    useCallback(async () => {
      if (
        !mapRef.current ||
        !window.google?.maps?.importLibrary
      ) {
        return;
      }

      if (!providerSharingLocation) {
        setDistanceMeters(null);
        setDurationMillis(null);
        setRouteError(null);
        return;
      }

      if (
        !Number.isFinite(
          currentProviderPosition.lat,
        ) ||
        !Number.isFinite(
          currentProviderPosition.lng,
        ) ||
        !Number.isFinite(
          serviceLocation.lat,
        ) ||
        !Number.isFinite(
          serviceLocation.lng,
        )
      ) {
        setRouteError(
          "Localização inválida para calcular a rota.",
        );

        return;
      }

      setIsRouteLoading(true);
      setRouteError(null);

      try {
        const { Route } =
          await window.google.maps.importLibrary(
            "routes",
          );

        /*
         * Google Routes API.
         */
        const request = {
          origin: currentProviderPosition,

          destination: serviceLocation,

          travelMode: "DRIVING",

          routingPreference:
            "TRAFFIC_AWARE",

          languageCode: "pt-BR",

          units: "METRIC",

          fields: [
            "path",
            "distanceMeters",
            "durationMillis",
            "localizedValues",
          ],
        };

        const result =
          await Route.computeRoutes(
            request,
          );

        const routes =
          result?.routes ?? [];

        if (routes.length === 0) {
          throw new Error(
            "Nenhuma rota encontrada.",
          );
        }

        const route = routes[0];

        /* --------------------------------------------------------------------
           REMOVE ROTA ANTERIOR
        -------------------------------------------------------------------- */

        routePolylinesRef.current.forEach(
          (polyline) => {
            try {
              polyline.setMap(null);
            } catch {
              // limpeza
            }
          },
        );

        routePolylinesRef.current = [];

        /* --------------------------------------------------------------------
           DESENHA NOVA ROTA
        -------------------------------------------------------------------- */

        if (
          typeof route.createPolylines ===
          "function"
        ) {
          const polylines =
            route.createPolylines({
              polylineOptions: {
                strokeOpacity: 0.95,
                strokeWeight: 6,
              },
            });

          polylines.forEach(
            (polyline: any) => {
              polyline.setMap(
                mapRef.current,
              );

              routePolylinesRef.current.push(
                polyline,
              );
            },
          );
        }

        /* --------------------------------------------------------------------
           DISTÂNCIA
        -------------------------------------------------------------------- */

        setDistanceMeters(
          typeof route.distanceMeters ===
            "number"
            ? route.distanceMeters
            : null,
        );

        /* --------------------------------------------------------------------
           TEMPO
        -------------------------------------------------------------------- */

        setDurationMillis(
          typeof route.durationMillis ===
            "number"
            ? route.durationMillis
            : null,
        );

        /* --------------------------------------------------------------------
           ENQUADRA O MAPA
        -------------------------------------------------------------------- */

        if (
          mapRef.current &&
          window.google?.maps?.LatLngBounds
        ) {
          const bounds =
            new window.google.maps.LatLngBounds();

          bounds.extend(
            currentProviderPosition,
          );

          bounds.extend(
            serviceLocation,
          );

          if (clientPosition) {
            bounds.extend(clientPosition);
          }

          mapRef.current.fitBounds(
            bounds,
            {
              top: 100,
              right: 30,
              bottom: 300,
              left: 30,
            },
          );

          setIsMapCentered(true);
        }
      } catch (error) {
        console.error(
          "AurenService rota:",
          error,
        );

        if (isMountedRef.current) {
          setRouteError(
            error instanceof Error
              ? error.message
              : "Não foi possível calcular a rota.",
          );
        }
      } finally {
        if (isMountedRef.current) {
          setIsRouteLoading(false);
        }
      }
    }, [
      clientPosition,
      currentProviderPosition,
      providerSharingLocation,
      serviceLocation,
    ]);

  /* ==========================================================================
     CALCULA ROTA QUANDO MAPA ESTÁ PRONTO
  ========================================================================== */

  useEffect(() => {
    if (!mapReady || !providerSharingLocation) {
      return;
    }

    void calculateRoute();
  }, [
    mapReady,
    calculateRoute,
    providerSharingLocation,
  ]);

  /* ==========================================================================
     ATUALIZAÇÃO DA ROTA A CADA 30 SEGUNDOS
  ========================================================================== */

  useEffect(() => {
    if (!mapReady) {
      return;
    }

    const interval =
      window.setInterval(() => {
        void calculateRoute();
      }, 30000);

    return () => {
      window.clearInterval(interval);
    };
  }, [
    mapReady,
    calculateRoute,
  ]);

  /* ==========================================================================
     CENTRALIZAR MAPA
  ========================================================================== */

  const centerMap =
    useCallback(() => {
      const map = mapRef.current;

      if (
        !map ||
        !window.google?.maps?.LatLngBounds
      ) {
        return;
      }

      const bounds =
        new window.google.maps.LatLngBounds();

      if (providerSharingLocation) {
        bounds.extend(
          currentProviderPosition,
        );
      }

      bounds.extend(serviceLocation);

      if (clientPosition) {
        bounds.extend(clientPosition);
      }

      map.fitBounds(bounds, {
        top: 90,
        right: 30,
        bottom: 300,
        left: 30,
      });

      setIsMapCentered(true);
    }, [
      clientPosition,
      currentProviderPosition,
      providerSharingLocation,
      serviceLocation,
    ]);

  /* ==========================================================================
     ABRIR GOOGLE MAPS
  ========================================================================== */

  const openExternalRoute =
    useCallback(() => {
      const destination =
        `${serviceLocation.lat},${serviceLocation.lng}`;

      const url =
        `https://www.google.com/maps/dir/?api=1` +
        `&destination=${encodeURIComponent(
          destination,
        )}` +
        `&travelmode=driving`;

      window.open(
        url,
        "_blank",
        "noopener,noreferrer",
      );
    }, [serviceLocation]);

  /* ==========================================================================
     STATUS
  ========================================================================== */

  const statusConfig: Record<
    ServiceStatus,
    {
      label: string;
      color: string;
      bg: string;
    }
  > = {
    searching: {
      label: "Procurando profissional",
      color: "text-amber-600",
      bg: "bg-amber-50",
    },

    accepted: {
      label: "Serviço confirmado",
      color: "text-blue-600",
      bg: "bg-blue-50",
    },

    onTheWay: {
      label: "Prestador a caminho",
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },

    arrived: {
      label: "Prestador chegou",
      color: "text-blue-600",
      bg: "bg-blue-50",
    },

    inProgress: {
      label: "Serviço em andamento",
      color: "text-violet-600",
      bg: "bg-violet-50",
    },

    finished: {
      label: "Serviço concluído",
      color: "text-slate-600",
      bg: "bg-slate-100",
    },
  };

  const currentStatus =
    statusConfig[serviceStatus];

  /* ==========================================================================
     TEXTO PRINCIPAL DO SERVIÇO
  ========================================================================== */

  const serviceTitle =
    serviceStatus === "arrived"
      ? "O prestador chegou"
      : serviceStatus === "inProgress"
        ? "Serviço em andamento"
        : serviceStatus === "finished"
          ? "Serviço concluído"
          : serviceStatus === "searching"
            ? "Procurando profissional"
            : "Prestador a caminho";

  /* ==========================================================================
     RENDER
  ========================================================================== */

  return (
    <div className="absolute inset-0 overflow-hidden bg-slate-100">

      {/* ====================================================================
          MAPA
      ==================================================================== */}

      <div
        ref={mapContainerRef}
        className="absolute inset-0"
      />

      {/* ====================================================================
          LOADING MAPA
      ==================================================================== */}

      {!mapReady && !mapError && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-100">
          <div className="flex flex-col items-center">
            <div className="w-14 h-14 rounded-2xl bg-white shadow-lg flex items-center justify-center">
              <Loader2
                size={24}
                className="text-blue-600 animate-spin"
              />
            </div>

            <p className="mt-4 text-sm font-extrabold text-slate-700">
              Carregando mapa
            </p>

            <p className="mt-1 text-[11px] text-slate-500">
              Preparando seu acompanhamento...
            </p>
          </div>
        </div>
      )}

      {/* ====================================================================
          ERRO MAPA
      ==================================================================== */}

      {mapError && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-100 px-6">
          <div className="w-full max-w-md rounded-[28px] bg-white border border-slate-200 shadow-xl p-6 text-center">

            <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 flex items-center justify-center">
              <XCircle
                size={25}
                className="text-red-500"
              />
            </div>

            <h2 className="mt-4 text-base font-extrabold text-slate-900">
              Não foi possível carregar o mapa
            </h2>

            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              {mapError}
            </p>

            <button
              type="button"
              onClick={() =>
                window.location.reload()
              }
              className="mt-5 w-full rounded-2xl bg-blue-600 text-white py-3.5 text-xs font-extrabold flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
            >
              <RefreshCw size={15} />

              Tentar novamente
            </button>

          </div>
        </div>
      )}

      {/* ====================================================================
          VOLTAR
      ==================================================================== */}

      <div className="absolute top-0 left-0 right-0 z-30 px-5 pt-14">
        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar"
          className="w-11 h-11 rounded-2xl bg-white/95 backdrop-blur-md shadow-lg flex items-center justify-center active:scale-95 transition-all"
        >
          <ArrowLeft
            size={19}
            className="text-slate-800"
          />
        </button>
      </div>

      {/* ====================================================================
          STATUS
      ==================================================================== */}

      {!mapError && (
        <div className="absolute top-[105px] left-1/2 -translate-x-1/2 z-30">
          <div
            className={`px-3.5 py-2 rounded-full ${currentStatus.bg} shadow-lg border border-white/80 backdrop-blur-md flex items-center gap-2`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                serviceStatus === "onTheWay"
                  ? "bg-emerald-500 animate-pulse"
                  : serviceStatus === "arrived"
                    ? "bg-blue-500"
                    : serviceStatus === "inProgress"
                      ? "bg-violet-500"
                      : serviceStatus === "finished"
                        ? "bg-slate-400"
                        : "bg-amber-500"
              }`}
            />

            <span
              className={`text-[10px] font-extrabold ${currentStatus.color}`}
            >
              {currentStatus.label}
            </span>
          </div>
        </div>
      )}

      {/* ====================================================================
          AVISO GPS CLIENTE
      ==================================================================== */}

      {showClientLocationMessage && (
        <div className="absolute top-[155px] left-5 right-5 z-30">
          <div className="rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-lg p-3">

            <div className="flex items-center gap-3">

              <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center flex-shrink-0">
                <Crosshair
                  size={17}
                  className="text-amber-600"
                />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-xs font-extrabold text-slate-800">
                  Localização não disponível
                </p>

                <p className="text-[10px] text-slate-500 mt-0.5">
                  Você ainda pode acompanhar o prestador.
                </p>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* ====================================================================
          CENTRALIZAR
      ==================================================================== */}

      {!mapError && (
        <button
          type="button"
          onClick={centerMap}
          aria-label="Centralizar mapa"
          className={`absolute right-5 bottom-[300px] z-30 w-12 h-12 rounded-2xl bg-white shadow-xl flex items-center justify-center active:scale-95 transition-all ${
            isMapCentered
              ? "text-blue-600"
              : "text-slate-700"
          }`}
        >
          <Crosshair
            size={20}
            strokeWidth={2.3}
          />
        </button>
      )}

      {/* ====================================================================
          PAINEL INFERIOR
      ==================================================================== */}

      <div className="absolute bottom-0 left-0 right-0 z-40">

        <div className="rounded-t-[32px] bg-white border-t border-slate-200 shadow-[0_-15px_50px_rgba(15,23,42,0.14)] px-5 pt-3 pb-7">

          {/* HANDLE */}

          <div className="w-10 h-1 rounded-full bg-slate-200 mx-auto mb-4" />

          {/* STATUS */}

          <div className="flex items-center justify-between">

            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-blue-600">
                Seu serviço
              </p>

              <h2 className="mt-1 text-[17px] font-extrabold text-slate-900">
                {serviceTitle}
              </h2>
            </div>

            <div className="flex items-center gap-1">
              <Clock3
                size={11}
                className="text-slate-400"
              />

              <span className="text-[9px] font-semibold text-slate-400">
                {providerSharingLocation
                  ? "Tempo real"
                  : "Aguardando início"}
              </span>
            </div>

          </div>

          {/* ==================================================================
              PRESTADOR
          ================================================================== */}

          <div className="flex items-center gap-3 mt-4">

            {/* FOTO */}

            <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-blue-100 flex-shrink-0">

              {providerPhoto ? (
                <img
                  src={providerPhoto}
                  alt={providerName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-2xl">
                    👨‍🔧
                  </span>
                </div>
              )}

              <span className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />

            </div>

            {/* DADOS */}

            <div className="flex-1 min-w-0">

              <div className="flex items-center gap-1.5">

                <p className="text-sm font-extrabold text-slate-900 truncate">
                  {providerName}
                </p>

                <CheckCircle2
                  size={13}
                  className="text-blue-500 flex-shrink-0"
                />

              </div>

              <p className="text-[10px] text-slate-500 mt-0.5 truncate">
                {providerCategory}
              </p>

              <div className="flex items-center gap-1 mt-1.5">

                <Star
                  size={10}
                  className="fill-yellow-400 text-yellow-400"
                />

                <span className="text-[10px] font-extrabold text-slate-700">
                  {providerRating.toFixed(1)}
                </span>

                <span className="text-[10px] text-slate-400">
                  • Prestador
                </span>

              </div>

            </div>

            {/* CONTATO */}

            <div className="flex items-center gap-2">

              <button
                type="button"
                aria-label="Enviar mensagem"
                className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 active:scale-95 transition-all"
              >
                <MessageCircle size={16} />
              </button>

              <button
                type="button"
                aria-label="Ligar para o prestador"
                className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 active:scale-95 transition-all"
              >
                <Phone size={16} />
              </button>

            </div>

          </div>

          {/* ==================================================================
              ETA
          ================================================================== */}

          <div className="grid grid-cols-2 gap-2.5 mt-4">

            <div className="rounded-2xl bg-slate-50 p-3 border border-slate-100">

              <div className="flex items-center gap-1.5">

                <Clock3
                  size={13}
                  className="text-blue-600"
                />

                <p className="text-[9px] font-semibold text-slate-400">
                  Chegada estimada
                </p>

              </div>

              <p className="mt-1 text-sm font-extrabold text-slate-900">
                {isRouteLoading
                  ? "Calculando..."
                  : durationMillis !== null
                    ? `~${formatDuration(
                        durationMillis,
                      )}`
                    : "Aguardando"}
              </p>

            </div>

            <div className="rounded-2xl bg-slate-50 p-3 border border-slate-100">

              <div className="flex items-center gap-1.5">

                <Navigation
                  size={13}
                  className="text-blue-600"
                />

                <p className="text-[9px] font-semibold text-slate-400">
                  Distância
                </p>

              </div>

              <p className="mt-1 text-sm font-extrabold text-slate-900">
                {isRouteLoading
                  ? "Calculando..."
                  : distanceMeters !== null
                    ? formatDistance(
                        distanceMeters,
                      )
                    : "—"}
              </p>

            </div>

          </div>

          {/* ==================================================================
              DESTINO
          ================================================================== */}

          <div className="flex items-center gap-3 mt-3 rounded-2xl border border-slate-100 bg-slate-50 p-3">

            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center flex-shrink-0">
              <MapPin
                size={17}
                className="text-red-500"
              />
            </div>

            <div className="flex-1 min-w-0">

              <p className="text-[9px] text-slate-400 font-semibold">
                Local do serviço
              </p>

              <p className="text-[11px] font-extrabold text-slate-800 truncate mt-0.5">
                {serviceAddress}
              </p>

            </div>

          </div>

          {/* ==================================================================
              PRESTADOR SEM GPS
          ================================================================== */}

          {!providerSharingLocation &&
            serviceStatus !== "finished" && (
              <div className="mt-3 rounded-2xl bg-amber-50 border border-amber-100 p-3">

                <div className="flex items-start gap-2.5">

                  <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center flex-shrink-0">
                    <Car
                      size={15}
                      className="text-amber-600"
                    />
                  </div>

                  <div>
                    <p className="text-[10px] font-extrabold text-amber-800">
                      Localização do prestador indisponível
                    </p>

                    <p className="text-[9px] text-amber-700/80 mt-0.5 leading-relaxed">
                      O GPS será liberado somente quando o prestador iniciar este serviço no dia agendado.
                    </p>
                  </div>

                </div>

              </div>
            )}

          {/* ==================================================================
              ERRO DA ROTA
          ================================================================== */}

          {routeError && (
            <div className="mt-3 rounded-2xl bg-red-50 border border-red-100 p-3">

              <div className="flex items-start gap-2.5">

                <XCircle
                  size={16}
                  className="text-red-500 flex-shrink-0 mt-0.5"
                />

                <div className="flex-1">

                  <p className="text-[10px] font-extrabold text-red-700">
                    Não foi possível calcular a rota
                  </p>

                  <p className="text-[9px] text-red-600/80 mt-0.5">
                    O mapa continua disponível.
                  </p>

                </div>

                <button
                  type="button"
                  onClick={() =>
                    void calculateRoute()
                  }
                  className="w-8 h-8 rounded-xl bg-white flex items-center justify-center active:scale-95"
                  aria-label="Tentar novamente"
                >
                  <RefreshCw
                    size={14}
                    className="text-red-600"
                  />
                </button>

              </div>

            </div>
          )}

          {/* ==================================================================
              AÇÕES
          ================================================================== */}

          <div className="flex gap-2.5 mt-3">

            <button
              type="button"
              onClick={centerMap}
              className="flex-1 rounded-2xl bg-blue-50 text-blue-700 py-3.5 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
            >
              <Crosshair size={15} />

              <span className="text-[10px] font-extrabold">
                Centralizar
              </span>
            </button>

            <button
              type="button"
              onClick={openExternalRoute}
              className="flex-1 rounded-2xl bg-blue-600 text-white py-3.5 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
            >
              <Navigation size={15} />

              <span className="text-[10px] font-extrabold">
                Ver rota
              </span>
            </button>

          </div>

        </div>

      </div>

      {/* ====================================================================
          ANIMAÇÃO GPS
      ==================================================================== */}

      <style>
        {`
          @keyframes aurenGpsPulse {
            0% {
              transform: scale(0.7);
              opacity: 0.75;
            }

            70% {
              transform: scale(1.35);
              opacity: 0;
            }

            100% {
              transform: scale(1.35);
              opacity: 0;
            }
          }
        `}
      </style>

    </div>
  );
}
