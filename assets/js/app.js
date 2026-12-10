    import { MARKER_LAYOUT_VERSION, backupMarkerLayout, loadMarkerLayout, saveMarkerLayout as saveMarkerLayoutToStorage } from './marker-storage.js?v=replay-vectors-20260915';
import { initDiscordMemberCount } from './discord-stats.js';
import { createVectorEditor } from './vector-editor.js?v=editor-shortcuts-20261108';
import { validateVectorGroups, pruneGroups } from './vector-model.js?v=route-selection-20260923';
import { validatePastedView } from './paste-validation.js';
let vectorEditor = null;
    import { commentImages } from './comment-images.js?v=comment-images-8b65f5deb648';
    import { defaultMarkerLayout, maps, translations } from './data.js?v=comment-media-share-20261122';
    import { normalizeTacticalSummary, resolveTacticalSummary, withVariationSummary } from './tactical-summary.js?v=variation-switch-20260914';
    import { acceptUpstreamMap, isMapSyncState, markLayoutAsLocalEdits, markMapEdited, mergeMapLayouts, sourceRevision } from './marker-merge.js?v=mobile-default-layout-20260917';


    const DEFAULT_ANNOTATION_OPACITY = 50;
    const ANNOTATION_OPACITY_STORAGE_KEY = "maptactic-route-aim-opacity-v1";
    const state = { selected: null, team: "Red", query: "", language: "en", theme: "dark", editMode: false, focusedTankMarkerId: null, commentLinkPending: null, commentLinkMarkerId: null, commentLinkMediaId: null, commentLinkRevealMarkerId: null, commentLinkMarkerData: null, contextMarkerId: null, contextAnnotationId: null, commentMarkerId: null, drawing: null, annotationOpacity: loadAnnotationOpacity() };
    const $ = (selector) => document.querySelector(selector);
    const markerCommentPopover = document.createElement("div");
    markerCommentPopover.className = "map-marker-comment-popover";
    markerCommentPopover.id = "map-marker-comment-popover";
    markerCommentPopover.setAttribute("role", "tooltip");
    markerCommentPopover.hidden = true;
    document.body.append(markerCommentPopover);
    let markerCommentPopoverAnchor = null;
    const markerCommentImagePreview = document.createElement("div");
    markerCommentImagePreview.className = "map-marker-comment-image-preview";
    markerCommentImagePreview.setAttribute("aria-hidden", "true");
    markerCommentImagePreview.hidden = true;
    const markerCommentImagePreviewCarousel = document.createElement("div");
    markerCommentImagePreviewCarousel.className = "map-marker-comment-carousel map-marker-comment-preview-carousel";
    const markerCommentImagePreviewClose = document.createElement("button");
    markerCommentImagePreviewClose.type = "button";
    markerCommentImagePreviewClose.className = "map-marker-comment-image-preview-close";
    markerCommentImagePreviewClose.textContent = "×";
    markerCommentImagePreview.append(markerCommentImagePreviewCarousel, markerCommentImagePreviewClose);
    document.body.append(markerCommentImagePreview);
    let markerCommentImagePreviewSource = null;
    let markerCommentImagePreviewSourceCarousel = null;
    const mapList = $("#map-list");
    const mapIndex = $(".map-index");
    const mapIndexPlaceholder = document.createElement("div");
    mapIndexPlaceholder.className = "map-index";
    mapIndexPlaceholder.style.visibility = "hidden";
    mapIndexPlaceholder.setAttribute("aria-hidden", "true");
    const pageTitleHeading = $("#page-title");
    const mapVariationSelect = $("#map-variation");
    const modalMapVariationSelect = $("#modal-map-variation");
    const mapBattleRating = $("#map-battle-rating");
    const copyLink = $("#copy-link");
    const copyLinkLabel = copyLink.querySelector("[data-copy-link-label]");
    const mapTacticalSummary = $("#map-tactical-summary");
    const mapTacticalSummaryCopy = $("#map-tactical-summary-copy");
    const mapTacticalSummaryView = $("#map-tactical-summary-view");
    const editMapTacticalSummary = $("#edit-map-tactical-summary");
    const mapTacticalSummaryEditor = $("#map-tactical-summary-editor");
    const mapTacticalSummaryEnglish = $("#map-tactical-summary-en");
    const mapTacticalSummaryKorean = $("#map-tactical-summary-ko");
    const mapTacticalSummaryEditorStatus = $("#map-tactical-summary-editor-status");
    const cancelMapTacticalSummary = $("#cancel-map-tactical-summary");
    const search = $("#map-search");
    const clearSearch = $("#clear-search");
    const mapImage = $("#map-image");
    const mapStage = $("#map-stage");
    const markerMediaHintStorageKey = "maptactic-marker-media-hint-dismissed-v1";
    const markerMediaHints = [...document.querySelectorAll("[data-media-hint]")];
    let markerMediaHintDismissed = false;
    try { markerMediaHintDismissed = localStorage.getItem(markerMediaHintStorageKey) === "1"; } catch (error) { /* Keep hints available when storage is blocked. */ }
    function dismissMarkerMediaHints() {
      markerMediaHintDismissed = true;
      markerMediaHints.forEach(hint => { hint.hidden = true; });
      try { localStorage.setItem(markerMediaHintStorageKey, "1"); } catch (error) { /* Dismiss for this visit. */ }
    }
    markerMediaHints.forEach(hint => {
      hint.hidden = markerMediaHintDismissed;
      hint.querySelector(".media-hint-dismiss")?.addEventListener("click", dismissMarkerMediaHints);
    });
    const imageStatus = $("#image-status");
    const dialog = $("#image-modal");
    const modalImage = $("#modal-image");
    const modalMapStage = $("#modal-map-stage");
    const modalMapCloseLayer = $("#modal-map-close-layer");
    const modalMapOverlayLayer = $("#modal-map-overlay-layer");
    const modalAnnotationLayer = $("#modal-annotation-layer");
    const modalMarkerLayer = $("#modal-marker-layer");
    const modalLegendList = $("#modal-legend-list");
    const modalToggleEditor = $("#modal-toggle-editor");
    const modalSaveMarkerLayout = $("#modal-save-marker-layout");
    const modalExportMarkerLayout = $("#modal-export-marker-layout");
    const modalImportMarkerLayout = $("#modal-import-marker-layout");
    const modalResetHiddenMarkers = $("#modal-reset-hidden-markers");
    const modalResetAllMarkers = $("#modal-reset-all-markers");
    const modalDeleteAllMarkers = $("#modal-delete-all-markers");
    const modalMarkerStatus = $("#modal-marker-status");
    const modalMapSyncAlert = $("#modal-map-sync-alert");
    const modalUseLatestMap = $("#modal-use-latest-map");
    const modalMarkerEditorNote = $("#modal-marker-editor-note");
    const modalMarkerContextMenu = $("#modal-marker-context-menu");
    const modalAnnotationContextMenu = $("#modal-annotation-context-menu");
    const annotationOpacityMainSlot = $("#annotation-opacity-main-slot");
    const annotationOpacityControl = $("#annotation-opacity-control");
    const annotationOpacitySlider = $("#annotation-opacity-slider");
    const annotationOpacityValue = $("#annotation-opacity-value");
    const languageButtons = document.querySelectorAll(".language-button");
    const themeToggles = document.querySelectorAll(".theme-toggle");
    const markerColorToggles = document.querySelectorAll(".marker-color-toggle");
    const markerStyleOverrides = new Map();
    const workspace = $(".workspace");
    const mapViewer = $(".map-viewer");
    const mapOverlayLayer = $("#map-overlay-layer");
    const markerLayer = $("#marker-layer");
    const annotationLayer = $("#annotation-layer");
    const legendGroups = [...document.querySelectorAll("[data-legend-group]")];
    const legendItems = Array.from(document.querySelectorAll(".legend-list .legend-item"));
    const toggleEditor = $("#toggle-editor");
    const saveMarkerLayout = $("#save-marker-layout");
    const exportMarkerLayout = $("#export-marker-layout");
    const importMarkerLayout = $("#import-marker-layout");
    const markerLayoutImportFile = $("#marker-layout-import-file");
    const resetHiddenMarkers = $("#reset-hidden-markers");
    const resetAllMarkers = $("#reset-all-markers");
    const deleteAllMarkers = $("#delete-all-markers");
    const markerStatus = $("#marker-status");
    const mapSyncAlert = $("#map-sync-alert");
    const useLatestMap = $("#use-latest-map");
    const markerEditorNote = $("#marker-editor-note");
    const mapLastUpdated = $("#map-last-updated");
    const editorActions = [...document.querySelectorAll("[data-editor-action]")];
    const markerContextMenu = $("#marker-context-menu");
    const annotationContextMenu = $("#annotation-context-menu");
    const markerTypes = new Map();
    const hiddenMarkers = new Set();
    const hiddenAnnotations = new Set();
    const hiddenMarkerTypes = new Set();
    const MARKER_STORAGE_KEY = "maptactic-marker-layout-v2";
    const MARKER_STORAGE_BACKUP_KEY = "maptactic-marker-layout-v2-backup-before-map-sync-v1";
    const DEFAULT_MARKER_LAYOUT_FILENAME = "Maptactic.json";
    const MAX_IMPORTED_MARKERS = 5000;
    const MAX_IMPORTED_ANNOTATIONS = 5000;
    const MAX_IMPORTED_ROUTE_POINTS = 25000;
    const MAX_MARKER_COMMENT_BYTES = 120;
    const MAX_COMMENT_POPOVER_WIDTH = 720;
    const MAX_COMMENT_POPOVER_HEIGHT_RATIO = 0.8;
    const MIN_PINNED_COMMENT_IMAGE_HEIGHT = 240;
    const MAX_COMMENT_IMAGES = 10;
    const COMMENT_IMAGE_INDICATOR_ACTIVE_MS = 1000;
    const COMMENT_IMAGE_SWIPE_MIN_DISTANCE = 40;
    const MOBILE_COMMENT_LAYOUT_QUERY = window.matchMedia("(max-width: 760px), (hover: none), (pointer: coarse)");
    const MOBILE_DEVICE_QUERY = window.matchMedia("(max-width: 760px), (any-pointer: coarse)");
    const MAP_UPDATED_AT_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;
    const COMMENT_TEXT_ENCODER = new TextEncoder();
    const COMMENT_IMAGES_BY_ID = new Map();
    const COMMENT_MEDIA_PATH_PATTERN = /^img\/(?:[^/]+\/)*scr_[^/]+\.(webp|gif|mp4)$/i;
    commentImages.forEach(image => {
      const pathMatch = typeof image?.path === "string" ? image.path.match(COMMENT_MEDIA_PATH_PATTERN) : null;
      const hasSafePath = Boolean(pathMatch) && !image.path.split("/").some(part => part === "." || part === "..");
      if (typeof image?.id !== "string" || !image.id || image.id.length > 240 || typeof image.label !== "string" || image.label.length > 240 || !hasSafePath || COMMENT_IMAGES_BY_ID.has(image.id)) return;
      const kind = pathMatch[1].toLowerCase() === "mp4" ? "video" : "image";
      COMMENT_IMAGES_BY_ID.set(image.id, Object.freeze({ id: image.id, path: `/${image.path}`, label: image.label, kind }));
    });
    function resolveCommentImageId(imageId) {
      if (typeof imageId !== "string") return null;
      if (COMMENT_IMAGES_BY_ID.has(imageId)) return imageId;
      const webpId = imageId.replace(/\.png$/i, ".webp");
      return webpId !== imageId && COMMENT_IMAGES_BY_ID.has(webpId) ? webpId : null;
    }
    const COMMENT_IMAGES = Object.freeze([...COMMENT_IMAGES_BY_ID.values()]);
    function setCommentMediaSource(media, item) {
      if (media instanceof HTMLVideoElement) {
        media.pause();
        media.src = item.path;
        media.load();
        const playPromise = media.play();
        if (playPromise?.catch) playPromise.catch(() => {});
        return;
      }
      media.src = item.path;
    }
    function createCommentMediaElement(item, { thumbnail = false } = {}) {
      const media = document.createElement(item.kind === "video" ? "video" : "img");
      media.className = thumbnail ? "marker-comment-media-thumbnail" : "map-marker-comment-media map-marker-comment-image";
      media.draggable = false;
      if (media instanceof HTMLVideoElement) {
        media.autoplay = true;
        media.loop = true;
        media.muted = true;
        media.defaultMuted = true;
        media.playsInline = true;
        media.controls = false;
        media.preload = thumbnail ? "metadata" : "auto";
        media.setAttribute("autoplay", "");
        media.setAttribute("loop", "");
        media.setAttribute("muted", "");
        media.setAttribute("playsinline", "");
        media.setAttribute("disablepictureinpicture", "");
        media.setAttribute("aria-label", item.label);
      } else {
        media.alt = thumbnail ? "" : item.label;
        if (thumbnail) media.loading = "lazy";
      }
      if (thumbnail) media.setAttribute("aria-hidden", "true");
      setCommentMediaSource(media, item);
      return media;
    }
    function commentCarouselMedia(carousel) {
      return carousel?.querySelector(".map-marker-comment-media") || null;
    }
    function commentMediaDimensions(media) {
      if (media instanceof HTMLVideoElement) {
        return { ready: media.readyState >= 1, width: media.videoWidth, height: media.videoHeight };
      }
      return { ready: Boolean(media?.complete), width: media?.naturalWidth || 0, height: media?.naturalHeight || 0 };
    }
    const ANNOTATION_TYPES = new Set(["aimHere", "route"]);
    const MAP_DRAWING_REFERENCE_SIZE = 600;
    const MAP_MARKER_REFERENCE_SIZE = 1440;
    const MAP_ROUTE_REFERENCE_SIZE = 1440;
    const MAP_MARKER_BASE_SIZE = 32;
    const AIM_ARROW_BASE_STROKE = 1;
    const AIM_ARROW_HEAD_BASE_LENGTH = 6;
    const AIM_ARROW_HEAD_BASE_HEIGHT = 6;
    const ROUTE_BASE_STROKE = 3;
    const ROUTE_BASE_DASH_LENGTH = 7;
    const ROUTE_BASE_DASH_GAP = 7;
    // Every map supports these optional transparent area overlays. Short names are canonical;
    // long names remain as fallbacks for existing map assets. A missing file is ignored.
    const MAP_AREA_OVERLAYS = Object.freeze([
      { type: "coreArea", files: ["c.webp", "CoreArea.webp"] },
      { type: "coreArea", files: ["cb.webp", "CoreAreaBlue.webp"], team: "Blue" },
      { type: "coreArea", files: ["cr.webp", "CoreAreaRed.webp"], team: "Red" },
      { type: "dangerArea", files: ["d.webp", "DangerArea.webp"] },
      { type: "dangerArea", files: ["db.webp", "DangerAreaBlue.webp"], team: "Blue" },
      { type: "dangerArea", files: ["dr.webp", "DangerAreaRed.webp"], team: "Red" },
      { type: "notRecommended", files: ["n.webp", "NotRecommended.webp"] },
      { type: "notRecommended", files: ["nb.webp", "NotRecommendedBlue.webp"], team: "Blue" },
      { type: "notRecommended", files: ["nr.webp", "NotRecommendedRed.webp"], team: "Red" },
      { type: "antiAirArea", files: ["a.webp", "AntiAir.webp", "AntiAirArea.webp"] },
      { type: "antiAirArea", files: ["ab.webp", "AntiAirBlue.webp"], team: "Blue" },
      { type: "antiAirArea", files: ["ar.webp", "AntiAirRed.webp"], team: "Red" },
      { type: "spawnArea", files: ["s.webp", "SpawnArea.webp"] },
      { type: "spawnArea", files: ["sb.webp", "SpawnAreaBlue.webp"], team: "Blue" },
      { type: "spawnArea", files: ["sr.webp", "SpawnAreaRed.webp"], team: "Red" }
    ]);
    const unavailableMapOverlayFiles = new Set();
    // Larger values render above smaller values. Equal-priority markers keep their placement order.
    const MARKER_RENDER_Z_INDEX = Object.freeze({
      smokeshell: 400,
      artilleryStrike: 400,
      lightTank: 300,
      lightTankRed: 300,
      mainBattleTank: 300,
      mainBattleTankRed: 300,
      tankDestroyer: 300,
      tankDestroyerRed: 300,
      antiAir: 300,
      antiAirRed: 300,
      battleLine: 200,
      highRiskSpot: 200,
      sniper: 200,
      spawnKill: 200,
      route: 100,
      aimHere: 100
    });
    const TANK_MARKER_TYPES = new Set([
      "lightTank",
      "lightTankRed",
      "mainBattleTank",
      "mainBattleTankRed",
      "tankDestroyer",
      "tankDestroyerRed",
      "antiAir",
      "antiAirRed"
    ]);
    const COMMENTABLE_MARKER_TYPES = new Set([
      ...TANK_MARKER_TYPES,
      "smokeshell",
      "artilleryStrike"
    ]);
    const TANK_MARKER_TYPE_GROUPS = Object.freeze({
      standard: Object.freeze(["lightTank", "mainBattleTank", "tankDestroyer", "antiAir"]),
      red: Object.freeze(["lightTankRed", "mainBattleTankRed", "tankDestroyerRed", "antiAirRed"])
    });
    const ROLE_MARKER_TYPES = new Set(["battleLine", "highRiskSpot", "sniper", "spawnKill"]);
    const SPECIAL_MARKER_MAP_NAMES = new Set([
      "Surroundings of Volokolamsk",
      "Aral Sea",
      "Arctic Polar Base",
      "Arctic Pier",
      "Volokolamsk",
      "Frozen Pass",
      "Stalingrad"
    ]);
    const SPECIAL_TANK_ICON_PATHS = Object.freeze({
      lightTank: "/Legend/lt w b.webp",
      lightTankRed: "/Legend/lt w r.webp",
      mainBattleTank: "/Legend/mbt w b.webp",
      mainBattleTankRed: "/Legend/mbt w r.webp",
      tankDestroyer: "/Legend/td w b.webp",
      tankDestroyerRed: "/Legend/td w r.webp",
      antiAir: "/Legend/aa w b.webp",
      antiAirRed: "/Legend/aa w r.webp"
    });
    // Role markers are attached from a tank marker's context menu, never placed directly.
    const PLACEMENT_DISABLED_MARKER_TYPES = new Set([
      ...ROLE_MARKER_TYPES,
      "aimHere",
      "route",
      "coreArea",
      "dangerArea",
      "antiAirArea",
      "spawnArea",
      "notRecommended"
    ]);
    let legendDragActive = false;
    let copyLinkFeedbackTimer = null;

    legendItems.forEach(item => {
      const label = item.querySelector("[data-i18n]");
      const icon = item.querySelector("img");
      if (!label || !icon) return;
      item.dataset.markerType = label.dataset.i18n;
      item.setAttribute("role", "button");
      item.tabIndex = 0;
      markerTypes.set(label.dataset.i18n, { icon: icon.getAttribute("src") });
    });
    const mapNames = maps.map(map => map.name);
    const validMapNames = new Set(mapNames);
    let markerLayout = loadMarkerLayout(MARKER_STORAGE_KEY);
    const hadStoredMarkerLayout = Boolean(markerLayout.updatedAt);
    const hadMapSyncState = isMapSyncState(markerLayout.sync);
    const previousSourceRevision = hadMapSyncState ? markerLayout.sync.sourceRevision : null;
    const previousMapSyncState = hadMapSyncState ? JSON.stringify(markerLayout.sync) : null;
    let upstreamMarkerLayout = null;
    let upstreamMarkerLayoutRevision = null;
    let startupAppliedDefaultUpdates = false;
    const defaultTacticalSummaries = defaultMarkerLayout?.tacticalSummaries;
    if (!markerLayout.tacticalSummaries || typeof markerLayout.tacticalSummaries !== "object" || Array.isArray(markerLayout.tacticalSummaries)) {
      markerLayout.tacticalSummaries = defaultTacticalSummaries && typeof defaultTacticalSummaries === "object" && !Array.isArray(defaultTacticalSummaries)
        ? structuredClone(defaultTacticalSummaries)
        : {};
    }
    const LEGACY_MAP_NAMES = new Map([
      ["38 Parallel", "38th Parallel"],
      ["Aredennes", "Ardennes"],
      ["Ash river", "Ash River"],
      ["Battle of Hurtgen Forest", "Battle of Hürtgen Forest"],
      ["Sand of Sinai", "Sands of Sinai"],
      ["Surrounding of Volokolamsk", "Surroundings of Volokolamsk"]
    ]);
    ["markers", "annotations"].forEach(section => {
      if (!markerLayout[section] || typeof markerLayout[section] !== "object" || Array.isArray(markerLayout[section])) return;
      Object.entries(markerLayout[section]).forEach(([key, value]) => {
        const separator = key.indexOf("::");
        if (separator < 0) return;
        const currentName = key.slice(0, separator);
        const correctedName = LEGACY_MAP_NAMES.get(currentName);
        if (!correctedName) return;
        const correctedKey = `${correctedName}${key.slice(separator)}`;
        if (!(correctedKey in markerLayout[section])) markerLayout[section][correctedKey] = value;
        delete markerLayout[section][key];
      });
    });
    const storedMapUpdated = markerLayout.mapUpdated;
    markerLayout.mapUpdated = Object.fromEntries(maps.map(map => {
      const legacyName = [...LEGACY_MAP_NAMES.entries()].find(([, correctedName]) => correctedName === map.name)?.[0];
      const storedDate = storedMapUpdated?.[map.name] || (legacyName ? storedMapUpdated?.[legacyName] : null);
      return [map.name, typeof storedDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(storedDate) ? storedDate : map.updated];
    }));
    const storedMapUpdatedAt = markerLayout.mapUpdatedAt;
    markerLayout.mapUpdatedAt = Object.fromEntries(maps.flatMap(map => {
      const legacyName = [...LEGACY_MAP_NAMES.entries()].find(([, correctedName]) => correctedName === map.name)?.[0];
      const storedTimestamp = storedMapUpdatedAt?.[map.name] || (legacyName ? storedMapUpdatedAt?.[legacyName] : null);
      return validMapUpdatedAt(storedTimestamp) ? [[map.name, storedTimestamp]] : [];
    }));
    const validMarkerLayoutKeys = new Set(maps.flatMap(map => map.variations.flatMap(variation => ["Red", "Blue"].map(team => `${map.name}::${variation.id}|${team}`))));

    function t(key) {
      return translations[state.language][key];
    }
    function validMapUpdatedAt(value) {
      return typeof value === "string" && MAP_UPDATED_AT_PATTERN.test(value) && !Number.isNaN(Date.parse(value));
    }
    function loadAnnotationOpacity() {
      try {
        const savedValue = localStorage.getItem(ANNOTATION_OPACITY_STORAGE_KEY);
        if (savedValue === null) return DEFAULT_ANNOTATION_OPACITY;
        const value = Number(savedValue);
        return Number.isFinite(value) ? Math.min(100, Math.max(0, Math.round(value))) : DEFAULT_ANNOTATION_OPACITY;
      } catch (error) {
        return DEFAULT_ANNOTATION_OPACITY;
      }
    }
    function mountAnnotationOpacityControl(slot) {
      if (slot && annotationOpacityControl.parentElement !== slot) slot.prepend(annotationOpacityControl);
    }
    function updateAnnotationOpacity() {
      const value = state.annotationOpacity;
      annotationOpacitySlider.value = String(value);
      annotationOpacitySlider.setAttribute("aria-valuetext", `${value}%`);
      annotationOpacityValue.value = `${value}%`;
      document.documentElement.style.setProperty("--annotation-opacity", String(value / 100));
      document.documentElement.style.setProperty("--annotation-dimmed-opacity", String((value / 100) * .2));
      document.documentElement.classList.toggle("annotation-opacity-zero", value === 0);
    }
    function setAnnotationOpacity(value, { persist = true } = {}) {
      const nextValue = Math.min(100, Math.max(0, Math.round(Number(value))));
      if (!Number.isFinite(nextValue)) return;
      state.annotationOpacity = nextValue;
      updateAnnotationOpacity();
      if (!persist) return;
      try {
        localStorage.setItem(ANNOTATION_OPACITY_STORAGE_KEY, String(nextValue));
      } catch (error) {
        // The live setting still works when browser storage is unavailable.
      }
    }
    function mapLabel(map) {
      return state.language === "ko" ? map.aliases : map.name;
    }
    function renderRecentUpdates() {
      const list = $("#recent-update-list");
      if (!list) return;
      const recentMaps = maps
        .map((map, catalogIndex) => ({ map, catalogIndex }))
        .sort((left, right) => {
          const leftTimestamp = validMapUpdatedAt(left.map.updatedAt) ? Math.floor(Date.parse(left.map.updatedAt) / 1000) : Date.parse(`${left.map.updated}T00:00:00Z`) / 1000;
          const rightTimestamp = validMapUpdatedAt(right.map.updatedAt) ? Math.floor(Date.parse(right.map.updatedAt) / 1000) : Date.parse(`${right.map.updated}T00:00:00Z`) / 1000;
          return (rightTimestamp - leftTimestamp) || (left.catalogIndex - right.catalogIndex);
        })
        .slice(0, 5);
      const dateFormatter = new Intl.DateTimeFormat(state.language === "ko" ? "ko-KR" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC"
      });
      list.replaceChildren(...recentMaps.map(({ map }) => {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = `/maps/${map.slug}/`;
        const name = document.createElement("span");
        name.className = "recent-update-name";
        name.textContent = mapLabel(map);
        const time = document.createElement("time");
        time.dateTime = map.updated;
        time.textContent = dateFormatter.format(new Date(`${map.updated}T00:00:00Z`));
        link.append(name, time);
        item.append(link);
        return item;
      }));
    }
    function mapVariationLabel(variation) {
      return `${t(variation.mode)} #${variation.number}`;
    }
    function mapBattleRatingLabel(map) {
      const min = Number(map.br.min).toFixed(1);
      return map.br.max == null ? `BR ${min}+` : `BR ${min} ~ ${Number(map.br.max).toFixed(1)}`;
    }
    function currentMapTacticalSummaryEntry(map) {
      if (!map) return null;
      if (Object.hasOwn(markerLayout.tacticalSummaries, map.name)) {
        return markerLayout.tacticalSummaries[map.name];
      }
      return map.tacticalSummary;
    }
    function currentMapTacticalSummary(map) {
      return resolveTacticalSummary(currentMapTacticalSummaryEntry(map), map?.variationId);
    }
    function mapTacticalSummaryLanguage(map, language = state.language) {
      const summaries = currentMapTacticalSummary(map);
      return [language, "en", "ko"].find(candidate => Array.isArray(summaries?.[candidate]) && summaries[candidate].length);
    }
    function mapTacticalSummarySentences(map, language = state.language) {
      const summaryLanguage = mapTacticalSummaryLanguage(map, language);
      return currentMapTacticalSummary(map)?.[summaryLanguage] || [];
    }
    function tacticalSummaryInputSentences(input) {
      return input.value.split(/\r?\n/).map(sentence => sentence.trim()).filter(Boolean);
    }
    function tacticalSummaryFromEditor() {
      const en = tacticalSummaryInputSentences(mapTacticalSummaryEnglish);
      const ko = tacticalSummaryInputSentences(mapTacticalSummaryKorean);
      return {
        ...(en.length ? { en } : {}),
        ...(ko.length ? { ko } : {})
      };
    }
    function closeTacticalSummaryEditor() {
      mapTacticalSummaryEditor.hidden = true;
      mapTacticalSummaryView.hidden = false;
      mapTacticalSummaryEditorStatus.textContent = "";
    }
    function openTacticalSummaryEditor() {
      if (!state.selected || !state.editMode) return;
      const summary = currentMapTacticalSummary(state.selected) || {};
      mapTacticalSummaryEnglish.value = Array.isArray(summary.en) ? summary.en.join("\n") : "";
      mapTacticalSummaryKorean.value = Array.isArray(summary.ko) ? summary.ko.join("\n") : "";
      mapTacticalSummaryEditorStatus.textContent = "";
      mapTacticalSummaryView.hidden = true;
      mapTacticalSummaryEditor.hidden = false;
      mapTacticalSummary.open = true;
      mapTacticalSummaryEnglish.focus();
    }
    function saveTacticalSummary() {
      if (!state.selected || !state.editMode) return;
      const summary = tacticalSummaryFromEditor();
      const previous = markerLayout.tacticalSummaries[state.selected.name];
      markerLayout.tacticalSummaries[state.selected.name] = withVariationSummary(
        currentMapTacticalSummaryEntry(state.selected), state.selected.variationId, summary
      );
      if (!persistMarkerLayout("tacticalSummarySaved", { touchMap: true })) {
        if (previous === undefined) delete markerLayout.tacticalSummaries[state.selected.name];
        else markerLayout.tacticalSummaries[state.selected.name] = previous;
        mapTacticalSummaryEditorStatus.textContent = t("storageError");
        return;
      }
      closeTacticalSummaryEditor();
      updateSelectedMapDetails();
      mapTacticalSummary.open = true;
    }
    function mapDocumentDescription(map) {
      const summary = mapTacticalSummarySentences(map).join(" ");
      if (summary) return summary;
      if (state.language === "ko") return `${mapLabel(map)}의 주요 교전 지역과 이동 경로를 살펴보고 워썬더 지상전 전술을 계획하세요.`;
      return `Explore key engagement areas and movement routes for ${map.name} in War Thunder Ground Battles.`;
    }
    function findBaseMap(map) {
      return maps.find(candidate => candidate.name === map?.name) || map;
    }
    function expandMapVariation(map, variationId) {
      const baseMap = findBaseMap(map);
      const variation = baseMap.variations.find(item => item.id === variationId) || baseMap.variations[0];
      return { ...baseMap, ...variation, variationId: variation.id };
    }
    function renderMapVariationSelect() {
      if (!state.selected) {
        mapVariationSelect.replaceChildren();
        modalMapVariationSelect.replaceChildren();
        mapVariationSelect.disabled = true;
        modalMapVariationSelect.disabled = true;
        return;
      }
      [mapVariationSelect, modalMapVariationSelect].forEach(select => {
        const options = document.createDocumentFragment();
        state.selected.variations.forEach(variation => {
          const option = document.createElement("option");
          option.value = variation.id;
          option.textContent = mapVariationLabel(variation);
          options.append(option);
        });
        select.replaceChildren(options);
        select.value = state.selected.variationId;
        select.disabled = false;
      });
    }
    function setTheme(theme) {
      state.theme = theme;
      const isLight = theme === "light";
      document.body.classList.toggle("light-theme", isLight);
      document.documentElement.style.colorScheme = isLight ? "light" : "dark";
      document.querySelector('meta[name="theme-color"]').setAttribute("content", isLight ? "#edf2ed" : "#111719");
      themeToggles.forEach(button => {
        button.setAttribute("aria-pressed", String(isLight));
        button.textContent = t(isLight ? "darkTheme" : "lightTheme");
        button.setAttribute("aria-label", t(isLight ? "switchToDarkTheme" : "switchToLightTheme"));
      });
    }
    function updatePrimaryImageMetadata(url, imageUrl, caption) {
      const metadata = document.getElementById("page-image-metadata");
      if (!metadata) return;
      metadata.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        url,
        primaryImageOfPage: { "@type": "ImageObject", contentUrl: imageUrl, caption }
      });
    }
    function updateMapDocumentMetadata() {
      $(".hero").classList.add("map-detail-hero");
      if (!state.selected) return;
      const pageTitle = `War Thunder ${state.selected.name} Map Guide | WarDevOps`;
      const pageDescription = mapDocumentDescription(state.selected);
      const canonicalUrl = `https://wardevops.github.io/maps/${state.selected.slug}/`;
      const previewUrl = `https://wardevops.github.io${mapPath(state.selected, state.team)}`;
      updatePrimaryImageMetadata(canonicalUrl, previewUrl, `${state.selected.name} map for War Thunder Ground Battles`);
      document.title = pageTitle;
      pageTitleHeading.textContent = `${state.selected.name} War Thunder Map Guide`;
      document.querySelector('meta[name="description"]').setAttribute("content", pageDescription);
      document.querySelector('link[rel="canonical"]').setAttribute("href", canonicalUrl);
      document.querySelector('meta[property="og:title"]').setAttribute("content", pageTitle);
      document.querySelector('meta[property="og:description"]').setAttribute("content", pageDescription);
      document.querySelector('meta[property="og:url"]').setAttribute("content", canonicalUrl);
      document.querySelector('meta[property="og:image"]').setAttribute("content", previewUrl);
      document.querySelector('meta[name="twitter:title"]').setAttribute("content", pageTitle);
      document.querySelector('meta[name="twitter:description"]').setAttribute("content", pageDescription);
      document.querySelector('meta[name="twitter:image"]').setAttribute("content", previewUrl);
    }
    function updateLibraryDocumentMetadata() {
      updatePrimaryImageMetadata("https://wardevops.github.io/", "https://wardevops.github.io/img/Darwin%20Hill/Darwin%20Hill.webp", "Darwin Hill map for War Thunder Ground Battles");
      $(".hero").classList.remove("map-detail-hero");
      document.title = t("pageTitle");
      pageTitleHeading.textContent = "War Thunder Map Guides & Tactics";
      document.querySelector('meta[name="description"]').setAttribute("content", t("metaDescription"));
      document.querySelector('link[rel="canonical"]').setAttribute("href", "https://wardevops.github.io/");
      document.querySelector('meta[property="og:title"]').setAttribute("content", "War Thunder Map Guide & Tactics | WarDevOps");
      document.querySelector('meta[property="og:description"]').setAttribute("content", t("metaDescription"));
      document.querySelector('meta[property="og:url"]').setAttribute("content", "https://wardevops.github.io/");
      document.querySelector('meta[property="og:image"]').setAttribute("content", "https://wardevops.github.io/img/Darwin%20Hill/Darwin%20Hill.webp");
      document.querySelector('meta[name="twitter:title"]').setAttribute("content", "War Thunder Map Guide & Tactics | WarDevOps");
      document.querySelector('meta[name="twitter:description"]').setAttribute("content", t("metaDescription"));
      document.querySelector('meta[name="twitter:image"]').setAttribute("content", "https://wardevops.github.io/img/Darwin%20Hill/Darwin%20Hill.webp");
    }
    function updateSummaryPreview() {
      const button = $("#summary-read-more");
      const expanded = button.getAttribute("aria-expanded") === "true";
      mapTacticalSummaryCopy.classList.toggle("is-condensed", !expanded && !state.editMode);
      button.textContent = t(expanded ? "readLessSummary" : "readMoreSummary");
      requestAnimationFrame(() => {
        button.hidden = state.editMode || mapTacticalSummary.hidden
          || (!expanded && mapTacticalSummaryCopy.scrollHeight <= mapTacticalSummaryCopy.clientHeight + 1);
      });
    }
    function updateSelectedMapDetails() {
      if (!state.selected) return;
      $("#selected-map-name").textContent = mapLabel(state.selected);
      const summarySentences = mapTacticalSummarySentences(state.selected);
      const selectedMapChanged = mapTacticalSummary.dataset.mapName !== state.selected.name
        || mapTacticalSummary.dataset.variationId !== state.selected.variationId;
      if (selectedMapChanged) {
        mapTacticalSummary.open = true;
        $("#summary-read-more").setAttribute("aria-expanded", "false");
        closeTacticalSummaryEditor();
      }
      mapTacticalSummary.dataset.mapName = state.selected.name;
      mapTacticalSummary.dataset.variationId = state.selected.variationId;
      $("#map-tactical-summary-scope").textContent = mapVariationLabel(state.selected);
      mapTacticalSummary.hidden = summarySentences.length === 0 && !state.editMode;
      editMapTacticalSummary.hidden = !state.editMode;
      mapTacticalSummaryCopy.lang = mapTacticalSummaryLanguage(state.selected) || state.language;
      // Reuse the pre-rendered body; rebuild only for changed content or language.
      const summaryUnchanged = summarySentences.length > 0
        && mapTacticalSummaryCopy.children.length === summarySentences.length
        && summarySentences.every((sentence, index) => {
          const paragraph = mapTacticalSummaryCopy.children[index];
          return paragraph.tagName === "P" && !paragraph.className && paragraph.textContent === sentence;
        });
      if (!summaryUnchanged) {
        const summaryParagraphs = summarySentences.map(sentence => {
          const paragraph = document.createElement("p");
          paragraph.textContent = sentence;
          return paragraph;
        });
        if (!summaryParagraphs.length) {
          const emptySummary = document.createElement("p");
          emptySummary.className = "map-tactical-summary-empty";
          emptySummary.textContent = t("tacticalSummaryEmpty");
          summaryParagraphs.push(emptySummary);
        }
        mapTacticalSummaryCopy.replaceChildren(...summaryParagraphs);
      }
      updateSummaryPreview();
      mapBattleRating.textContent = mapBattleRatingLabel(state.selected);
      mapImage.alt = `${mapLabel(state.selected)} ${mapVariationLabel(state.selected)} ${state.team}`;
      const mapUpdated = state.selected.updated;
      mapLastUpdated.dateTime = mapUpdated;
      mapLastUpdated.textContent = mapUpdated;
      if (/^\/maps\/[^/]+\/?$/.test(window.location.pathname)) updateMapDocumentMetadata();
      renderMapVariationSelect();
      updateMapSyncControls();
    }
    function setLanguage(language) {
      state.language = language;
      document.documentElement.lang = language;
      document.title = t("pageTitle");
      document.querySelector('meta[name="description"]').setAttribute("content", t("metaDescription"));
      document.querySelectorAll("[data-i18n]").forEach(element => { element.textContent = t(element.dataset.i18n); });
      document.querySelectorAll("[data-i18n-placeholder]").forEach(element => { element.placeholder = t(element.dataset.i18nPlaceholder); });
      document.querySelectorAll("[data-i18n-aria]").forEach(element => { element.setAttribute("aria-label", t(element.dataset.i18nAria)); });
      languageButtons.forEach(button => { button.setAttribute("aria-pressed", String(button.dataset.language === language)); });
      renderRecentUpdates();
      window.dispatchEvent(new CustomEvent("maptactic:languagechange", { detail: { language } }));
      document.querySelectorAll(".marker-context-menu").forEach(contextMenu => {
        const picker = contextMenu.querySelector("[data-marker-comment-image-picker]");
        renderCommentImageOptions(contextMenu, selectedCommentImageIds(picker));
      });
      setTheme(state.theme);
      updateSelectedMapDetails();
      imageStatus.textContent = mapStage.classList.contains("load-error") ? t("imageError") : t("loading");
      updateMarkerEditor();
      updateLegendVisibility();
      renderMarkers();
      renderList();
    }

    function currentMarkerKey() {
      return state.selected ? `${state.selected.name}::${state.selected.variationId}|${state.team}` : null;
    }
    function currentMarkers() {
      const key = currentMarkerKey();
      if (!key) return [];
      if (!Array.isArray(markerLayout.markers[key])) markerLayout.markers[key] = [];
      return markerLayout.markers[key];
    }
    function currentAnnotations() {
      const key = currentMarkerKey();
      if (!key) return [];
      if (!markerLayout.annotations || typeof markerLayout.annotations !== "object" || Array.isArray(markerLayout.annotations)) markerLayout.annotations = {};
      if (!Array.isArray(markerLayout.annotations[key])) markerLayout.annotations[key] = [];
      return markerLayout.annotations[key];
    }
    function setMarkerStatus(key) {
      const message = key ? t(key) : "";
      markerStatus.textContent = message;
      modalMarkerStatus.textContent = message;
    }
    function updateMapSyncControls() {
      const hasConflict = Boolean(state.selected && markerLayout.sync?.conflicts?.includes(state.selected.name));
      mapSyncAlert.hidden = !hasConflict;
      modalMapSyncAlert.hidden = !hasConflict;
    }
    function localIsoDate(date = new Date()) {
      return new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString().slice(0, 10);
    }
    function touchCurrentMapUpdated() {
      if (!state.selected) return;
      const now = new Date();
      if (!markerLayout.mapUpdated || typeof markerLayout.mapUpdated !== "object" || Array.isArray(markerLayout.mapUpdated)) markerLayout.mapUpdated = {};
      if (!markerLayout.mapUpdatedAt || typeof markerLayout.mapUpdatedAt !== "object" || Array.isArray(markerLayout.mapUpdatedAt)) markerLayout.mapUpdatedAt = {};
      markerLayout.mapUpdated[state.selected.name] = localIsoDate(now);
      markerLayout.mapUpdatedAt[state.selected.name] = now.toISOString().replace(/\.\d{3}Z$/, "Z");
      updateSelectedMapDetails();
    }
    function persistMarkerLayout(statusKey = "savedLocally", { touchMap = false } = {}) {
      try {
        Object.keys(markerLayout.vectorGroups || {}).forEach(key => pruneGroups(markerLayout, key));
        vectorEditor?.onExternalCommit();
        if (touchMap) {
          touchCurrentMapUpdated();
          if (state.selected && upstreamMarkerLayout) {
            markMapEdited(markerLayout, upstreamMarkerLayout, mapNames, state.selected.name, upstreamMarkerLayoutRevision);
          }
        }
        saveMarkerLayoutToStorage(MARKER_STORAGE_KEY, markerLayout);
        updateMapSyncControls();
        setMarkerStatus(statusKey);
        return true;
      } catch (error) {
        setMarkerStatus("storageError");
        return false;
      }
    }
    function markerIdentity(marker) {
      return `${currentMarkerKey()}|${marker.id}`;
    }
    function annotationIdentity(annotation) {
      return `${currentMarkerKey()}|${annotation.id}`;
    }
    function markerTypeIdentity(type) {
      return `${currentMarkerKey()}|type:${type}`;
    }
    function encodeAssetPath(path) {
      return path.split("/").map(segment => encodeURIComponent(segment)).join("/");
    }
    function mapOverlayPath(map, file) {
      return `/img/${encodeAssetPath(map.folder)}/${encodeURIComponent(file)}`;
    }
    function mapOverlayIdentity(map, file) {
      return `${map.folder}|${file}`;
    }
    function currentMapOverlays() {
      if (!state.selected) return [];
      const availableFiles = new Set(state.selected.overlays || []);
      return MAP_AREA_OVERLAYS
        .filter(overlay => !overlay.team || overlay.team === state.team)
        .map(overlay => {
          const file = overlay.files.find(candidate => availableFiles.has(candidate));
          return file ? { ...overlay, files: [file] } : null;
        })
        .filter(Boolean);
    }
    function isMarkerHidden(marker) {
      if (marker.id === state.commentLinkRevealMarkerId) return false;
      return hiddenMarkers.has(markerIdentity(marker)) || hiddenMarkerTypes.has(markerTypeIdentity(marker.type));
    }
    function isAnnotationHidden(annotation) {
      return hiddenAnnotations.has(annotationIdentity(annotation)) || hiddenMarkerTypes.has(markerTypeIdentity(annotation.type));
    }
    function isTankMarker(marker) {
      return Boolean(marker && TANK_MARKER_TYPES.has(marker.type));
    }
    function isCommentableMarker(marker) {
      return Boolean(marker && COMMENTABLE_MARKER_TYPES.has(marker.type));
    }
    function isRoleMarker(marker) {
      return Boolean(marker && ROLE_MARKER_TYPES.has(marker.type));
    }
    function usesSpecialMarkerStyle() {
      if (!state.selected) return false;
      return markerStyleOverrides.get(state.selected.name) ?? SPECIAL_MARKER_MAP_NAMES.has(state.selected.name);
    }
    function updateMarkerColorToggle() {
      const darkIcons = usesSpecialMarkerStyle();
      markerColorToggles.forEach(button => {
        button.disabled = !state.selected;
        button.textContent = t(darkIcons ? "showWhiteIcons" : "showBlackIcons");
        button.setAttribute("aria-label", t(darkIcons ? "showWhiteIcons" : "showBlackIcons"));
        button.setAttribute("aria-pressed", String(!darkIcons));
      });
    }
    function toggleMarkerColor() {
      if (!state.selected) return;
      markerStyleOverrides.set(state.selected.name, !usesSpecialMarkerStyle());
      hideMarkerContextMenu();
      hideAnnotationContextMenu();
      renderMarkers();
    }
    function markerIconPath(marker, fallbackPath) {
      return usesSpecialMarkerStyle() && isTankMarker(marker)
        ? SPECIAL_TANK_ICON_PATHS[marker.type] || fallbackPath
        : fallbackPath;
    }
    function usesSpecialDarkAnnotationStyle(annotation) {
      return usesSpecialMarkerStyle()
        && (annotation.type === "aimHere" || (annotation.type === "route" && !annotation.dangerRoute));
    }
    function commentByteLength(value) {
      return COMMENT_TEXT_ENCODER.encode(value).length;
    }
    function limitCommentToByteLength(value) {
      let result = "";
      let bytes = 0;
      for (const character of String(value ?? "")) {
        const characterBytes = COMMENT_TEXT_ENCODER.encode(character).length;
        if (bytes + characterBytes > MAX_MARKER_COMMENT_BYTES) break;
        result += character;
        bytes += characterBytes;
      }
      return result;
    }
    function normalizeMarkerComment(value) {
      return limitCommentToByteLength(String(value ?? "").trim());
    }
    function markerComment(marker) {
      if (!isCommentableMarker(marker)) return "";
      const preferred = marker[`comment${state.language === "ko" ? "Ko" : "En"}`];
      const alternate = marker[`comment${state.language === "ko" ? "En" : "Ko"}`];
      return normalizeMarkerComment(preferred) || normalizeMarkerComment(alternate) || normalizeMarkerComment(marker.comment);
    }
    function markerCommentImageIds(marker) {
      if (!isCommentableMarker(marker)) return [];
      const candidateIds = Array.isArray(marker.commentImages)
        ? marker.commentImages
        : (typeof marker.commentImage === "string" ? [marker.commentImage] : []);
      return [...new Set(candidateIds)]
        .map(resolveCommentImageId)
        .filter(Boolean)
        .slice(0, MAX_COMMENT_IMAGES);
    }
    function deployedCommentMarker(marker) {
      if (!marker || !upstreamMarkerLayout || !currentMarkerKey()) return null;
      const deployed = upstreamMarkerLayout.markers?.[currentMarkerKey()]?.find(item => item.id === marker.id);
      if (!deployed) return null;
      if (["comment", "commentEn", "commentKo"].some(key => (marker[key] || "") !== (deployed[key] || ""))) return null;
      const mediaIds = markerCommentImageIds(marker);
      const deployedMediaIds = markerCommentImageIds(deployed);
      if (!mediaIds.length || JSON.stringify(mediaIds) !== JSON.stringify(deployedMediaIds)) return null;
      return deployed;
    }
    function markerCommentImages(marker) {
      return markerCommentImageIds(marker).map(imageId => COMMENT_IMAGES_BY_ID.get(imageId));
    }
    function markerHasComment(marker) {
      return Boolean(markerComment(marker) || markerCommentImageIds(marker).length);
    }
    function usesMobileDeviceLayout() {
      return MOBILE_DEVICE_QUERY.matches;
    }
    function usesMobileCommentLayout() {
      return MOBILE_COMMENT_LAYOUT_QUERY.matches;
    }
    function normalizedCarouselIndex(index, imageCount) {
      return imageCount ? ((index % imageCount) + imageCount) % imageCount : 0;
    }
    function activateCommentCarouselIndicators(carousel) {
      if (!carousel) return;
      carousel.classList.add("is-indicator-active");
      window.clearTimeout(carousel._commentIndicatorTimer);
      carousel._commentIndicatorTimer = window.setTimeout(() => {
        carousel.classList.remove("is-indicator-active");
      }, COMMENT_IMAGE_INDICATOR_ACTIVE_MS);
    }
    function renderCommentCarouselIndicators(carousel) {
      carousel.querySelector(".map-marker-comment-indicator-hit-area")?.remove();
      const images = carousel._commentImages || [];
      if (images.length < 2) return;
      const hitArea = document.createElement("div");
      const indicators = document.createElement("div");
      hitArea.className = "map-marker-comment-indicator-hit-area";
      indicators.className = "map-marker-comment-indicators";
      indicators.setAttribute("role", "group");
      indicators.setAttribute("aria-label", t("commentImageNavigation"));
      images.forEach((image, index) => {
        const indicator = document.createElement("button");
        const isCurrent = index === carousel._commentImageIndex;
        const clickable = !usesMobileCommentLayout();
        indicator.type = "button";
        indicator.className = "map-marker-comment-indicator";
        indicator.dataset.commentImageIndex = String(index);
        indicator.setAttribute("aria-label", `${index + 1} / ${images.length}`);
        indicator.setAttribute("aria-pressed", String(isCurrent));
        indicator.tabIndex = clickable ? 0 : -1;
        if (!clickable) indicator.setAttribute("aria-hidden", "true");
        indicator.title = image.label;
        indicator.addEventListener("click", event => {
          event.preventDefault();
          event.stopPropagation();
          if (!clickable) return;
          setCommentCarouselIndex(carousel, index);
        });
        indicators.append(indicator);
      });
      hitArea.append(indicators);
      carousel.append(hitArea);
    }
    function renderCommentCarouselClickNavigation(carousel) {
      carousel.querySelector(".map-marker-comment-click-navigation")?.remove();
      const images = carousel._commentImages || [];
      if (images.length < 2) return;
      const navigation = document.createElement("div");
      navigation.className = "map-marker-comment-click-navigation";
      [
        { direction: -1, className: "previous", label: t("previousCommentImage") },
        { direction: 1, className: "next", label: t("nextCommentImage") }
      ].forEach(({ direction, className, label }) => {
        const button = document.createElement("button");
        let handledMousePointer = false;
        const navigate = () => {
          setCommentCarouselIndex(carousel, carousel._commentImageIndex + direction);
          activateCommentCarouselIndicators(carousel);
        };
        button.type = "button";
        button.className = `map-marker-comment-click-zone ${className}`;
        button.setAttribute("aria-label", label);
        button.title = label;
        button.addEventListener("pointerdown", event => {
          if (event.pointerType !== "mouse") return;
          event.preventDefault();
          event.stopPropagation();
          handledMousePointer = true;
          navigate();
        });
        button.addEventListener("click", event => {
          event.preventDefault();
          event.stopPropagation();
          if (handledMousePointer) {
            handledMousePointer = false;
            return;
          }
          handledMousePointer = false;
          navigate();
        });
        navigation.append(button);
      });
      carousel.append(navigation);
    }
    function setCommentCarouselIndex(carousel, index, { animate = true, notify = true } = {}) {
      const images = carousel?._commentImages || [];
      if (!images.length) return;
      const nextIndex = normalizedCarouselIndex(index, images.length);
      const item = images[nextIndex];
      const expectedTagName = item.kind === "video" ? "VIDEO" : "IMG";
      const changed = nextIndex !== carousel._commentImageIndex;
      let media = commentCarouselMedia(carousel);
      if (!media || media.tagName !== expectedTagName) {
        const nextMedia = createCommentMediaElement(item);
        if (media) media.replaceWith(nextMedia);
        else carousel.prepend(nextMedia);
        media = nextMedia;
      } else {
        setCommentMediaSource(media, item);
      }
      carousel._commentImageIndex = nextIndex;
      media.title = item.label;
      if (media instanceof HTMLImageElement) media.alt = item.label;
      else media.setAttribute("aria-label", item.label);
      if (carousel._commentMediaInteractive) {
        media.tabIndex = 0;
        media.setAttribute("role", "button");
        media.setAttribute("aria-label", t("enlargeCommentImage"));
      } else {
        media.removeAttribute("tabindex");
        media.removeAttribute("role");
      }
      if (changed && animate) {
        media.classList.remove("is-changing");
        void media.offsetWidth;
        media.classList.add("is-changing");
      }
      carousel.querySelectorAll(".map-marker-comment-indicator").forEach((indicator, indicatorIndex) => {
        indicator.setAttribute("aria-pressed", String(indicatorIndex === nextIndex));
      });
      if (notify && changed) carousel._commentImageChange?.(nextIndex);
    }
    function configureCommentCarousel(carousel, images, initialIndex = 0, onChange = null, { clickNavigation = false } = {}) {
      carousel._commentImages = images;
      carousel._commentImageIndex = normalizedCarouselIndex(initialIndex, images.length);
      carousel._commentImageChange = onChange;
      renderCommentCarouselIndicators(carousel);
      if (clickNavigation) renderCommentCarouselClickNavigation(carousel);
      else carousel.querySelector(".map-marker-comment-click-navigation")?.remove();
      setCommentCarouselIndex(carousel, carousel._commentImageIndex, { animate: false, notify: false });
    }
    function bindCommentImageSwipe(carousel, enabled = () => usesMobileCommentLayout()) {
      if (carousel._commentSwipeBound) return;
      carousel._commentSwipeBound = true;
      let swipe = null;
      let blockClick = false;
      carousel.addEventListener("pointerdown", event => {
        if (event.pointerType === "mouse" || !enabled() || (carousel._commentImages?.length || 0) < 2) return;
        swipe = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY };
        activateCommentCarouselIndicators(carousel);
        carousel.setPointerCapture?.(event.pointerId);
      });
      carousel.addEventListener("pointermove", event => {
        if (!swipe || swipe.pointerId !== event.pointerId) return;
        const deltaX = event.clientX - swipe.startX;
        const deltaY = event.clientY - swipe.startY;
        if (Math.abs(deltaX) > Math.abs(deltaY)) event.preventDefault();
        activateCommentCarouselIndicators(carousel);
      });
      const finishSwipe = event => {
        if (!swipe || swipe.pointerId !== event.pointerId) return;
        const deltaX = event.clientX - swipe.startX;
        const deltaY = event.clientY - swipe.startY;
        const requiredDistance = Math.max(COMMENT_IMAGE_SWIPE_MIN_DISTANCE, carousel.clientWidth * .1);
        if (Math.abs(deltaX) >= requiredDistance && Math.abs(deltaX) > Math.abs(deltaY)) {
          setCommentCarouselIndex(carousel, carousel._commentImageIndex + (deltaX < 0 ? 1 : -1));
          blockClick = true;
        }
        activateCommentCarouselIndicators(carousel);
        swipe = null;
      };
      carousel.addEventListener("pointerup", finishSwipe);
      carousel.addEventListener("pointercancel", finishSwipe);
      carousel.addEventListener("click", event => {
        if (!blockClick) return;
        blockClick = false;
        event.preventDefault();
        event.stopImmediatePropagation();
      }, true);
    }
    function hideMarkerCommentImagePreview({ restoreFocus = false } = {}) {
      const sourceCarousel = markerCommentImagePreviewSourceCarousel;
      markerCommentImagePreview.hidden = true;
      markerCommentImagePreview.classList.remove("is-touch-open");
      markerCommentImagePreview.style.removeProperty("left");
      markerCommentImagePreview.style.removeProperty("top");
      markerCommentImagePreview.style.removeProperty("width");
      markerCommentImagePreview.style.removeProperty("height");
      markerCommentImagePreview.setAttribute("aria-hidden", "true");
      markerCommentImagePreview.removeAttribute("role");
      markerCommentImagePreview.removeAttribute("aria-modal");
      markerCommentImagePreview.removeAttribute("aria-label");
      const previewMedia = commentCarouselMedia(markerCommentImagePreviewCarousel);
      if (previewMedia instanceof HTMLVideoElement) {
        previewMedia.pause();
        previewMedia.removeAttribute("src");
        previewMedia.load();
      }
      previewMedia?.remove();
      markerCommentImagePreviewSource = null;
      markerCommentImagePreviewSourceCarousel = null;
      markerCommentImagePreviewCarousel._commentImages = [];
      markerCommentImagePreviewCarousel._commentImageIndex = 0;
      markerCommentImagePreviewCarousel._commentImageChange = null;
      markerCommentImagePreviewCarousel._commentMarker = null;
      markerCommentImagePreviewCarousel.querySelector(".map-marker-comment-indicator-hit-area")?.remove();
      markerCommentImagePreviewCarousel.querySelector(".map-marker-comment-click-navigation")?.remove();
      markerCommentImagePreviewCarousel.querySelector(".map-marker-comment-share")?.remove();
      if (restoreFocus) sourceCarousel?.querySelector(".map-marker-comment-media")?.focus({ preventScroll: true });
    }
    function positionMarkerCommentImagePreview() {
      if (markerCommentImagePreview.hidden || !markerCommentImagePreviewSource?.isConnected) return;
      const previewMedia = commentCarouselMedia(markerCommentImagePreviewCarousel);
      if (!previewMedia) return;
      const visualViewport = window.visualViewport;
      const viewportLeft = visualViewport?.offsetLeft || 0;
      const viewportTop = visualViewport?.offsetTop || 0;
      const viewportWidth = visualViewport?.width || window.innerWidth;
      const viewportHeight = visualViewport?.height || window.innerHeight;
      markerCommentImagePreview.style.left = `${viewportLeft}px`;
      markerCommentImagePreview.style.top = `${viewportTop}px`;
      markerCommentImagePreview.style.width = `${viewportWidth}px`;
      markerCommentImagePreview.style.height = `${viewportHeight}px`;
      previewMedia.style.maxWidth = `${Math.max(0, viewportWidth - 16)}px`;
      previewMedia.style.maxHeight = `${Math.max(0, viewportHeight - 16)}px`;
    }
    function showMarkerCommentImagePreview(sourceCarousel, { interactive = false } = {}) {
      const sourceMedia = commentCarouselMedia(sourceCarousel);
      if (!markerCommentPopover.classList.contains("is-pinned") || !sourceMedia?.isConnected) return;
      const previewHost = dialog.open ? dialog : document.body;
      if (markerCommentImagePreview.parentElement !== previewHost) previewHost.append(markerCommentImagePreview);
      markerCommentImagePreviewSource = sourceCarousel;
      markerCommentImagePreviewSourceCarousel = sourceCarousel;
      markerCommentImagePreview.classList.toggle("is-touch-open", interactive);
      markerCommentImagePreview.setAttribute("aria-hidden", String(!interactive));
      if (interactive) {
        markerCommentImagePreview.setAttribute("role", "dialog");
        markerCommentImagePreview.setAttribute("aria-modal", "true");
        markerCommentImagePreview.setAttribute("aria-label", t("commentImagePreview"));
      } else {
        markerCommentImagePreview.removeAttribute("role");
        markerCommentImagePreview.removeAttribute("aria-modal");
        markerCommentImagePreview.removeAttribute("aria-label");
      }
      configureCommentCarousel(
        markerCommentImagePreviewCarousel,
        sourceCarousel._commentImages || [],
        sourceCarousel._commentImageIndex,
        index => {
          setCommentCarouselIndex(sourceCarousel, index, { notify: false });
          const markerId = sourceCarousel._commentMarker?.id;
          if (markerId && state.commentLinkMarkerId === markerId && state.focusedTankMarkerId === markerId) {
            state.commentLinkMediaId = sourceCarousel._commentImages?.[index]?.id || null;
          }
        },
        { clickNavigation: true }
      );
      markerCommentImagePreviewCarousel._commentMarker = sourceCarousel._commentMarker || null;
      const shareButton = markerCommentImagePreviewCarousel._commentMarker
        ? createCommentMediaLinkButton(markerCommentImagePreviewCarousel._commentMarker, markerCommentImagePreviewCarousel)
        : null;
      if (shareButton) {
        markerCommentImagePreviewCarousel.append(shareButton);
        markerCommentImagePreview.setAttribute("aria-hidden", "false");
      }
      markerCommentImagePreviewClose.setAttribute("aria-label", t("closeCommentImage"));
      markerCommentImagePreview.hidden = false;
      const previewVideo = markerCommentImagePreviewCarousel.querySelector("video");
      if (previewVideo) {
        const playPromise = previewVideo.play();
        if (playPromise?.catch) playPromise.catch(() => {});
      }
      positionMarkerCommentImagePreview();
      if (usesMobileCommentLayout()) activateCommentCarouselIndicators(markerCommentImagePreviewCarousel);
      if (interactive) window.requestAnimationFrame(() => markerCommentImagePreviewClose.focus({ preventScroll: true }));
    }
    markerCommentImagePreviewCarousel.addEventListener("load", event => {
      if (event.target.matches?.(".map-marker-comment-media")) positionMarkerCommentImagePreview();
    }, true);
    markerCommentImagePreviewCarousel.addEventListener("loadedmetadata", event => {
      if (event.target.matches?.(".map-marker-comment-media")) positionMarkerCommentImagePreview();
    }, true);
    markerCommentImagePreview.addEventListener("click", event => {
      if (!markerCommentImagePreview.classList.contains("is-touch-open")) return;
      if (event.target !== markerCommentImagePreview) return;
      event.stopPropagation();
      hideMarkerCommentImagePreview({ restoreFocus: true });
    });
    markerCommentImagePreviewClose.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      hideMarkerCommentImagePreview({ restoreFocus: true });
    });
    markerCommentImagePreview.addEventListener("keydown", event => {
      if (!usesMobileCommentLayout() || !markerCommentImagePreview.classList.contains("is-touch-open") || event.key !== "Tab") return;
      event.preventDefault();
      markerCommentImagePreviewClose.focus({ preventScroll: true });
    });
    bindCommentImageSwipe(markerCommentImagePreviewCarousel, () => usesMobileCommentLayout() && !markerCommentImagePreview.hidden);
    function hideMarkerCommentPopover(anchor = null, { force = false } = {}) {
      if (anchor && markerCommentPopoverAnchor !== anchor) return;
      if (!force && markerCommentPopover.classList.contains("is-pinned")) return;
      hideMarkerCommentImagePreview();
      markerCommentPopover.hidden = true;
      markerCommentPopover.style.removeProperty("left");
      markerCommentPopover.style.removeProperty("top");
      markerCommentPopover.style.removeProperty("width");
      markerCommentPopover.style.removeProperty("max-width");
      markerCommentPopover.style.removeProperty("max-height");
      markerCommentPopover.style.removeProperty("visibility");
      markerCommentPopover.replaceChildren();
      markerCommentPopover.classList.remove("has-image", "is-pinned", "is-mobile-sheet");
      markerCommentPopover.setAttribute("role", "tooltip");
      markerCommentPopover.removeAttribute("aria-modal");
      markerCommentPopover.removeAttribute("aria-labelledby");
      markerCommentPopoverAnchor = null;
    }
    function closeFocusedTankComment({ restoreFocus = false } = {}) {
      const markerId = state.focusedTankMarkerId;
      if (!markerId) return;
      state.focusedTankMarkerId = null;
      clearCommentLinkTarget();
      renderMarkers();
      if (!restoreFocus) return;
      window.requestAnimationFrame(() => {
        const activeMarkerLayer = dialog.open ? modalMarkerLayer : markerLayer;
        activeMarkerLayer.querySelector(`.map-marker[data-marker-id="${CSS.escape(markerId)}"]`)?.focus({ preventScroll: true });
      });
    }
    function clearCommentLinkTarget() {
      state.commentLinkPending = null;
      state.commentLinkMarkerId = null;
      state.commentLinkMediaId = null;
      state.commentLinkRevealMarkerId = null;
      state.commentLinkMarkerData = null;
    }
    function positionMarkerCommentPopover(anchor) {
      if (markerCommentPopover.hidden || markerCommentPopoverAnchor !== anchor || !anchor.isConnected) return;
      const gap = 10;
      const viewportMargin = 8;
      const visualViewport = window.visualViewport;
      const viewportLeft = visualViewport?.offsetLeft || 0;
      const viewportTop = visualViewport?.offsetTop || 0;
      const viewportWidth = visualViewport?.width || window.innerWidth;
      const viewportHeight = visualViewport?.height || window.innerHeight;
      const viewportRight = viewportLeft + viewportWidth;
      const viewportBottom = viewportTop + viewportHeight;
      if (markerCommentPopover.classList.contains("is-mobile-sheet")) {
        const sheetWidth = Math.max(0, Math.min(MAX_COMMENT_POPOVER_WIDTH, viewportWidth - viewportMargin * 2));
        const sheetHeight = Math.max(0, Math.min(viewportHeight * MAX_COMMENT_POPOVER_HEIGHT_RATIO, viewportHeight - viewportMargin * 2));
        markerCommentPopover.style.width = `${sheetWidth}px`;
        markerCommentPopover.style.maxWidth = `${sheetWidth}px`;
        markerCommentPopover.style.maxHeight = `${sheetHeight}px`;
        const popoverRect = markerCommentPopover.getBoundingClientRect();
        markerCommentPopover.style.left = `${viewportLeft + Math.max(viewportMargin, (viewportWidth - popoverRect.width) / 2)}px`;
        markerCommentPopover.style.top = `${Math.max(viewportTop + viewportMargin, viewportBottom - popoverRect.height - viewportMargin)}px`;
        markerCommentPopover.style.visibility = "visible";
        return;
      }
      const anchorRect = anchor.getBoundingClientRect();
      const availableAbove = Math.max(0, anchorRect.top - gap - viewportTop - viewportMargin);
      const availableBelow = Math.max(0, viewportBottom - viewportMargin - anchorRect.bottom - gap);
      const maximumPopoverWidth = Math.max(0, Math.min(MAX_COMMENT_POPOVER_WIDTH, viewportWidth - viewportMargin * 2));
      const maximumPopoverHeight = Math.max(
        0,
        Math.min(viewportHeight * MAX_COMMENT_POPOVER_HEIGHT_RATIO, Math.max(availableAbove, availableBelow))
      );
      markerCommentPopover.style.maxWidth = `${maximumPopoverWidth}px`;
      markerCommentPopover.style.maxHeight = `${maximumPopoverHeight}px`;
      const commentMedia = markerCommentPopover.querySelector(".map-marker-comment-media");
      const mediaDimensions = commentMediaDimensions(commentMedia);
      if (mediaDimensions.ready && mediaDimensions.width && mediaDimensions.height) {
        const mediaHeight = commentMedia.getBoundingClientRect().height;
        const nonMediaHeight = Math.max(0, markerCommentPopover.scrollHeight - mediaHeight);
        const popoverStyle = getComputedStyle(markerCommentPopover);
        const contentWidth = Math.max(0, markerCommentPopover.clientWidth - Number.parseFloat(popoverStyle.paddingLeft) - Number.parseFloat(popoverStyle.paddingRight));
        const mediaRatio = mediaDimensions.width / mediaDimensions.height;
        const availableMediaHeight = Math.max(0, maximumPopoverHeight - nonMediaHeight);
        const minimumMediaHeight = markerCommentPopover.classList.contains("is-pinned")
          ? Math.min(MIN_PINNED_COMMENT_IMAGE_HEIGHT, mediaDimensions.height)
          : 0;
        const targetMediaHeight = Math.min(
          mediaDimensions.height,
          Math.max(minimumMediaHeight, Math.min(contentWidth / mediaRatio, availableMediaHeight))
        );
        const targetMediaWidth = targetMediaHeight * mediaRatio;
        commentMedia.style.width = `${targetMediaWidth}px`;
        commentMedia.style.maxWidth = "none";
        commentMedia.style.maxHeight = "none";
        commentMedia.style.justifySelf = targetMediaWidth > contentWidth ? "start" : "center";
      }
      const popoverRect = markerCommentPopover.getBoundingClientRect();
      const placeAbove = availableAbove >= popoverRect.height || availableAbove >= availableBelow;
      const preferredTop = placeAbove ? anchorRect.top - popoverRect.height - gap : anchorRect.bottom + gap;
      const left = Math.min(
        Math.max(viewportLeft + viewportMargin, anchorRect.left + (anchorRect.width - popoverRect.width) / 2),
        Math.max(viewportLeft + viewportMargin, viewportRight - popoverRect.width - viewportMargin)
      );
      const top = Math.min(
        Math.max(viewportTop + viewportMargin, preferredTop),
        Math.max(viewportTop + viewportMargin, viewportBottom - popoverRect.height - viewportMargin)
      );
      markerCommentPopover.style.left = `${left}px`;
      markerCommentPopover.style.top = `${top}px`;
      markerCommentPopover.style.visibility = "visible";
    }
    function showMarkerCommentPopover(anchor, marker, { pinned = false, initialMediaId = null } = {}) {
      if (state.focusedTankMarkerId && state.focusedTankMarkerId !== marker?.id) return;
      const comment = markerComment(marker);
      const commentImages = markerCommentImages(marker);
      if (!comment && !commentImages.length) {
        hideMarkerCommentPopover();
        return;
      }
      const popoverHost = dialog.open ? dialog : document.body;
      if (markerCommentPopover.parentElement !== popoverHost) popoverHost.append(markerCommentPopover);
      const content = document.createDocumentFragment();
      hideMarkerCommentImagePreview();
      markerCommentPopoverAnchor = anchor;
      const mobileSheet = pinned && usesMobileCommentLayout();
      markerCommentPopover.classList.toggle("has-image", Boolean(commentImages.length));
      markerCommentPopover.classList.toggle("is-pinned", pinned);
      markerCommentPopover.classList.toggle("is-mobile-sheet", mobileSheet);
      markerCommentPopover.setAttribute("role", mobileSheet ? "dialog" : "tooltip");
      if (mobileSheet) {
        const closeButton = document.createElement("button");
        closeButton.type = "button";
        closeButton.className = "map-marker-comment-close";
        closeButton.setAttribute("aria-label", t("closeComment"));
        closeButton.textContent = "×";
        closeButton.addEventListener("click", event => {
          event.preventDefault();
          event.stopPropagation();
          closeFocusedTankComment({ restoreFocus: true });
        });
        content.append(closeButton);
        markerCommentPopover.setAttribute("aria-modal", "false");
        markerCommentPopover.setAttribute("aria-label", t("commentTitle"));
        markerCommentPopover.removeAttribute("aria-labelledby");
      } else {
        markerCommentPopover.removeAttribute("aria-modal");
        markerCommentPopover.removeAttribute("aria-label");
        markerCommentPopover.removeAttribute("aria-labelledby");
      }
      if (commentImages.length) {
        const carousel = document.createElement("div");
        carousel.className = "map-marker-comment-carousel";
        carousel._commentMediaInteractive = mobileSheet;
        const initialMediaIndex = initialMediaId ? commentImages.findIndex(image => image.id === initialMediaId) : 0;
        configureCommentCarousel(carousel, commentImages, Math.max(0, initialMediaIndex), index => {
          if (state.commentLinkMarkerId === marker.id && state.focusedTankMarkerId === marker.id) {
            state.commentLinkMediaId = commentImages[index]?.id || null;
          }
          if (!markerCommentImagePreview.hidden && markerCommentImagePreviewSourceCarousel === carousel) {
            setCommentCarouselIndex(markerCommentImagePreviewCarousel, index, { notify: false });
          }
          positionMarkerCommentPopover(anchor);
        });
        carousel._commentMarker = marker;
        if (pinned) {
          const shareButton = createCommentMediaLinkButton(marker, carousel);
          if (shareButton) carousel.append(shareButton);
        }
        bindCommentImageSwipe(carousel);
        const handleMediaReady = event => {
          if (event.target === commentCarouselMedia(carousel)) positionMarkerCommentPopover(anchor);
        };
        carousel.addEventListener("load", handleMediaReady, true);
        carousel.addEventListener("loadedmetadata", handleMediaReady, true);
        carousel.addEventListener("pointerdown", event => {
          if (event.pointerType !== "mouse") activateCommentCarouselIndicators(carousel);
        });
        carousel.addEventListener("pointerenter", event => {
          if (!mobileSheet && event.pointerType === "mouse") showMarkerCommentImagePreview(carousel);
        });
        carousel.addEventListener("pointerleave", event => {
          if (!mobileSheet && event.pointerType === "mouse" && !markerCommentImagePreview.classList.contains("is-touch-open")
            && !markerCommentImagePreview.contains(event.relatedTarget)) hideMarkerCommentImagePreview();
        });
        carousel.addEventListener("click", event => {
          if (!event.target.closest?.(".map-marker-comment-media")) return;
          event.preventDefault();
          event.stopPropagation();
          if (markerCommentImagePreview.hidden || !markerCommentImagePreview.classList.contains("is-touch-open")) showMarkerCommentImagePreview(carousel, { interactive: true });
          else hideMarkerCommentImagePreview();
        });
        carousel.addEventListener("keydown", event => {
          if (!mobileSheet || !event.target.matches?.(".map-marker-comment-media") || (event.key !== "Enter" && event.key !== " ")) return;
          event.preventDefault();
          if (markerCommentImagePreview.hidden) showMarkerCommentImagePreview(carousel, { interactive: true });
          else hideMarkerCommentImagePreview();
        });
        content.append(carousel);
      }
      if (comment) {
        const text = document.createElement("span");
        text.className = "map-marker-comment-text";
        text.textContent = comment;
        content.append(text);
      }
      markerCommentPopover.replaceChildren(content);
      markerCommentPopover.style.visibility = "hidden";
      markerCommentPopover.hidden = false;
      positionMarkerCommentPopover(anchor);
    }
    function currentCommentImages() {
      if (!state.selected) return COMMENT_IMAGES;
      const mapDirectory = `${findBaseMap(state.selected).folder}/`;
      return COMMENT_IMAGES.filter(image => image.id.startsWith(mapDirectory));
    }
    function linkedTankMarker(marker) {
      if (isTankMarker(marker)) return marker;
      if (!isRoleMarker(marker) || typeof marker.parentTankId !== "string") return null;
      return currentMarkers().find(item => item.id === marker.parentTankId && isTankMarker(item)) || null;
    }
    function linkedMarkers(marker) {
      const tank = linkedTankMarker(marker);
      if (!tank) return marker ? [marker] : [];
      return currentMarkers().filter(item => item.id === tank.id || item.parentTankId === tank.id);
    }
    function linkedRoleMarker(tankMarker) {
      return currentMarkers().find(marker => marker.parentTankId === tankMarker.id && isRoleMarker(marker)) || null;
    }
    function syncLinkedRoleMarkerPosition(tankMarker) {
      linkedMarkers(tankMarker).forEach(marker => {
        if (!isRoleMarker(marker)) return;
        marker.x = tankMarker.x;
        marker.y = tankMarker.y;
      });
    }
    function linkedAimAnnotations(tankMarker) {
      if (!isTankMarker(tankMarker)) return [];
      return currentAnnotations().filter(annotation => annotation.type === "aimHere" && annotation.parentTankId === tankMarker.id);
    }
    function syncLinkedAimAnnotationPosition(tankMarker) {
      linkedAimAnnotations(tankMarker).forEach(annotation => {
        annotation.startX = tankMarker.x;
        annotation.startY = tankMarker.y;
      });
    }
    function createLayoutId() {
      return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    }
    function modalLegendItems() {
      return Array.from(modalLegendList.querySelectorAll(".legend-item"));
    }
    function allLegendItems() {
      return [...legendItems, ...modalLegendItems()];
    }
    function isDrawingTool(type) {
      return type === "route";
    }
    function isLegendPlacementEnabled(type) {
      return isMarkerPlacementEnabled(type);
    }
    function bindLegendItem(item) {
      item.addEventListener("click", () => {
        if (legendDragActive) return;
        if (state.editMode && isDrawingTool(item.dataset.markerType)) {
          startRouteDrawing();
          return;
        }
        toggleLegendMarkerType(item.dataset.markerType);
      });
      item.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        if (state.editMode && isDrawingTool(item.dataset.markerType)) {
          startRouteDrawing();
          return;
        }
        toggleLegendMarkerType(item.dataset.markerType);
      });
      item.addEventListener("dragstart", event => {
        if (!state.editMode || !isMarkerPlacementEnabled(item.dataset.markerType) || !event.dataTransfer) {
          event.preventDefault();
          return;
        }
        legendDragActive = true;
        event.dataTransfer.effectAllowed = "copy";
        event.dataTransfer.setData("application/x-maptactic-marker-type", item.dataset.markerType);
        event.dataTransfer.setData("text/plain", item.dataset.markerType);
      });
      item.addEventListener("dragend", () => { window.setTimeout(() => { legendDragActive = false; }, 0); });
    }
    function buildModalLegend() {
      modalLegendList.replaceChildren();
      legendGroups.forEach(sourceGroup => {
        const group = document.createElement("details");
        group.className = "legend-group";
        group.open = sourceGroup.open;
        group.append(sourceGroup.querySelector("summary").cloneNode(true));
        const list = document.createElement("ul");
        list.className = "legend-list";
        if (sourceGroup.querySelector("summary")?.dataset.i18n === "legendTactical") {
          const opacitySlot = document.createElement("li");
          opacitySlot.className = "annotation-opacity-slot";
          opacitySlot.dataset.annotationOpacityModalSlot = "";
          list.append(opacitySlot);
        }
        sourceGroup.querySelectorAll(".legend-item").forEach(source => {
          const item = source.cloneNode(true);
          item.classList.add("modal-legend-item");
          const placementEnabled = isLegendPlacementEnabled(item.dataset.markerType);
          item.draggable = state.editMode && placementEnabled;
          item.classList.toggle("is-placement-disabled", state.editMode && !placementEnabled && !isDrawingTool(item.dataset.markerType));
          item.setAttribute("aria-disabled", String(state.editMode && !placementEnabled && !isDrawingTool(item.dataset.markerType)));
          bindLegendItem(item);
          list.append(item);
        });
        group.append(list);
        modalLegendList.append(group);
      });
      mountAnnotationOpacityControl(modalLegendList.querySelector("[data-annotation-opacity-modal-slot]"));
      updateLegendVisibility();
    }
    function updateLegendVisibility() {
      allLegendItems().forEach(item => {
        const isHidden = hiddenMarkerTypes.has(markerTypeIdentity(item.dataset.markerType));
        item.classList.toggle("is-marker-hidden", isHidden);
        item.setAttribute("aria-pressed", String(!isHidden));
        item.title = t(isHidden ? "legendTypeShown" : "legendTypeHidden");
      });
    }
    function hideMarker(marker) {
      linkedMarkers(marker).forEach(linkedMarker => hiddenMarkers.add(markerIdentity(linkedMarker)));
      const tankMarker = linkedTankMarker(marker);
      if (tankMarker) linkedAimAnnotations(tankMarker).forEach(annotation => hiddenAnnotations.add(annotationIdentity(annotation)));
      renderMarkers();
      setMarkerStatus("markerHidden");
    }
    function deleteMarker(markerId) {
      const markers = currentMarkers();
      const marker = markers.find(item => item.id === markerId);
      if (!marker) return;
      const tankMarker = linkedTankMarker(marker);
      const linkedMarkerIds = new Set(linkedMarkers(marker).map(item => item.id));
      markerLayout.markers[currentMarkerKey()] = markers.filter(item => !linkedMarkerIds.has(item.id));
      [...linkedMarkerIds].forEach(id => hiddenMarkers.delete(`${currentMarkerKey()}|${id}`));
      if (tankMarker) {
        const linkedAnnotationIds = new Set(linkedAimAnnotations(tankMarker).map(annotation => annotation.id));
        const annotations = currentAnnotations();
        markerLayout.annotations[currentMarkerKey()] = annotations.filter(annotation => !linkedAnnotationIds.has(annotation.id));
        [...linkedAnnotationIds].forEach(id => hiddenAnnotations.delete(`${currentMarkerKey()}|${id}`));
      }
      persistMarkerLayout("markerDeleted", { touchMap: true });
      renderMarkers();
    }
    function hideAnnotation(annotation) {
      hiddenAnnotations.add(annotationIdentity(annotation));
      renderMarkers();
      setMarkerStatus("drawingHidden");
    }
    function deleteAnnotation(annotationId) {
      const annotations = currentAnnotations();
      const annotation = annotations.find(item => item.id === annotationId);
      if (!annotation) return;
      markerLayout.annotations[currentMarkerKey()] = annotations.filter(item => item.id !== annotationId);
      hiddenAnnotations.delete(annotationIdentity(annotation));
      persistMarkerLayout("drawingDeleted", { touchMap: true });
      renderMarkers();
    }
    function toggleDangerRoute(annotation) {
      if (!annotation || annotation.type !== "route") return;
      annotation.dangerRoute = !annotation.dangerRoute;
      persistMarkerLayout(annotation.dangerRoute ? "dangerRouteEnabled" : "dangerRouteDisabled", { touchMap: true });
      renderMarkers();
    }
    function applyRoleMarker(tankMarker, roleType) {
      if (!isTankMarker(tankMarker) || !ROLE_MARKER_TYPES.has(roleType)) return;
      const existingRoleMarker = linkedRoleMarker(tankMarker);
      if (existingRoleMarker) {
        existingRoleMarker.type = roleType;
        existingRoleMarker.x = tankMarker.x;
        existingRoleMarker.y = tankMarker.y;
      } else {
        currentMarkers().push({
          id: createLayoutId(),
          type: roleType,
          x: tankMarker.x,
          y: tankMarker.y,
          parentTankId: tankMarker.id
        });
      }
      persistMarkerLayout("roleMarkerApplied", { touchMap: true });
      renderMarkers();
    }
    function changeTankMarkerType(tankMarker, tankType) {
      if (!isTankMarker(tankMarker) || !TANK_MARKER_TYPES.has(tankType)) return;
      const currentGroup = tankMarker.type.endsWith("Red") ? "red" : "standard";
      if (!TANK_MARKER_TYPE_GROUPS[currentGroup].includes(tankType) || tankMarker.type === tankType) return;
      tankMarker.type = tankType;
      persistMarkerLayout("tankMarkerTypeChanged", { touchMap: true });
      renderMarkers();
    }
    function resetCommentEditor(contextMenu) {
      const actionList = contextMenu.querySelector("[data-marker-action-list]");
      const editor = contextMenu.querySelector("[data-marker-comment-editor]");
      const inputs = contextMenu.querySelectorAll("[data-marker-comment-input]");
      actionList.hidden = false;
      editor.hidden = true;
      inputs.forEach(input => { input.value = ""; updateCommentByteCounter(input); });
      renderCommentImageOptions(contextMenu);
    }
    function selectedCommentImageIds(picker) {
      try {
        const selected = JSON.parse(picker?.dataset.selectedImageIds || "[]");
        return Array.isArray(selected) ? selected : [];
      } catch (error) {
        return [];
      }
    }
    function selectableCommentImages() {
      const currentKey = currentMarkerKey();
      const variationKey = currentKey?.slice(0, currentKey.lastIndexOf("|"));
      const ownMarker = currentMarkers().find(marker => marker.id === state.commentMarkerId);
      const ownImageIds = new Set(ownMarker ? markerCommentImageIds(ownMarker) : []);
      const assignedImageIds = new Set();
      Object.entries(markerLayout.markers).forEach(([key, markers]) => {
        // Image assignments are exclusive within a variation, not across the whole map.
        if (key.slice(0, key.lastIndexOf("|")) !== variationKey) return;
        markers.forEach(marker => {
          if (key === currentKey && marker.id === state.commentMarkerId) return;
          markerCommentImageIds(marker).forEach(id => assignedImageIds.add(id));
        });
      });
      return currentCommentImages().filter(image => ownImageIds.has(image.id) || !assignedImageIds.has(image.id));
    }
    function renderCommentImageOptions(contextMenu, selectedImageIds = []) {
      const picker = contextMenu.querySelector("[data-marker-comment-image-picker]");
      const availableImages = selectableCommentImages();
      const availableImageIds = new Set(availableImages.map(image => image.id));
      const resolvedImageIds = [...new Set(selectedImageIds)]
        .filter(imageId => availableImageIds.has(imageId))
        .slice(0, MAX_COMMENT_IMAGES);
      const resolvedImageIdSet = new Set(resolvedImageIds);
      const orderedImages = [
        ...resolvedImageIds.map(imageId => COMMENT_IMAGES_BY_ID.get(imageId)),
        ...availableImages.filter(image => !resolvedImageIdSet.has(image.id))
      ];
      const options = document.createDocumentFragment();
      const noImageOption = document.createElement("button");
      noImageOption.type = "button";
      noImageOption.className = "marker-comment-image-option no-image";
      noImageOption.dataset.markerCommentImageOption = "";
      noImageOption.setAttribute("aria-pressed", String(!resolvedImageIds.length));
      noImageOption.classList.toggle("selected", !resolvedImageIds.length);
      noImageOption.textContent = t("noCommentImage");
      options.append(noImageOption);
      orderedImages.forEach(image => {
        const option = document.createElement("button");
        const thumbnail = createCommentMediaElement(image, { thumbnail: true });
        const label = document.createElement("span");
        const isSelected = resolvedImageIdSet.has(image.id);
        const selectionIndex = resolvedImageIds.indexOf(image.id);
        option.type = "button";
        option.className = "marker-comment-image-option";
        option.dataset.markerCommentImageOption = image.id;
        option.setAttribute("aria-pressed", String(isSelected));
        option.classList.toggle("selected", isSelected);
        option.draggable = isSelected;
        option.title = !isSelected && resolvedImageIds.length >= MAX_COMMENT_IMAGES ? t("commentImageLimitReached") : image.label;
        option.disabled = !isSelected && resolvedImageIds.length >= MAX_COMMENT_IMAGES;
        label.textContent = isSelected ? `${selectionIndex + 1}. ${image.label}` : image.label;
        option.append(thumbnail, label);
        options.append(option);
      });
      picker.replaceChildren(options);
      picker.dataset.selectedImageIds = JSON.stringify(resolvedImageIds);
    }
    function selectCommentImage(contextMenu, imageId) {
      const picker = contextMenu.querySelector("[data-marker-comment-image-picker]");
      const selectedImageIds = selectedCommentImageIds(picker);
      if (!imageId) {
        renderCommentImageOptions(contextMenu);
      } else if (selectedImageIds.includes(imageId)) {
        renderCommentImageOptions(contextMenu, selectedImageIds.filter(selectedId => selectedId !== imageId));
      } else if (selectedImageIds.length < MAX_COMMENT_IMAGES && selectableCommentImages().some(image => image.id === imageId)) {
        renderCommentImageOptions(contextMenu, [...selectedImageIds, imageId]);
      }
      fitMarkerContextMenu(contextMenu);
    }
    function reorderSelectedCommentImages(contextMenu, sourceImageId, targetImageId) {
      const picker = contextMenu.querySelector("[data-marker-comment-image-picker]");
      const selectedImageIds = selectedCommentImageIds(picker);
      const sourceIndex = selectedImageIds.indexOf(sourceImageId);
      const targetIndex = selectedImageIds.indexOf(targetImageId);
      if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex) return;
      selectedImageIds.splice(targetIndex, 0, selectedImageIds.splice(sourceIndex, 1)[0]);
      renderCommentImageOptions(contextMenu, selectedImageIds);
      fitMarkerContextMenu(contextMenu);
    }
    function bindCommentImagePicker(picker) {
      let draggedImageId = "";
      picker.addEventListener("click", event => {
        const option = event.target.closest("[data-marker-comment-image-option]");
        if (!option || option.disabled) return;
        const contextMenu = picker.closest(".marker-context-menu");
        if (!contextMenu) return;
        event.preventDefault();
        event.stopPropagation();
        selectCommentImage(contextMenu, option.dataset.markerCommentImageOption);
      });
      picker.addEventListener("dragstart", event => {
        const option = event.target.closest(".marker-comment-image-option.selected[data-marker-comment-image-option]");
        if (!option?.dataset.markerCommentImageOption || !event.dataTransfer) {
          event.preventDefault();
          return;
        }
        draggedImageId = option.dataset.markerCommentImageOption;
        option.classList.add("is-dragging");
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("application/x-maptactic-comment-image", draggedImageId);
      });
      picker.addEventListener("dragover", event => {
        const option = event.target.closest(".marker-comment-image-option.selected[data-marker-comment-image-option]");
        if (!draggedImageId || !option?.dataset.markerCommentImageOption) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
      });
      picker.addEventListener("drop", event => {
        const option = event.target.closest(".marker-comment-image-option.selected[data-marker-comment-image-option]");
        if (!draggedImageId || !option?.dataset.markerCommentImageOption) return;
        event.preventDefault();
        reorderSelectedCommentImages(picker.closest(".marker-context-menu"), draggedImageId, option.dataset.markerCommentImageOption);
      });
      picker.addEventListener("dragend", () => {
        picker.querySelector(".is-dragging")?.classList.remove("is-dragging");
        draggedImageId = "";
      });
    }
    function fitMarkerContextMenu(contextMenu) {
      const stage = contextMenu === modalMarkerContextMenu ? modalMapStage : mapStage;
      const stageRect = stage.getBoundingClientRect();
      const visualViewport = window.visualViewport;
      const viewportLeft = visualViewport?.offsetLeft || 0;
      const viewportTop = visualViewport?.offsetTop || 0;
      const viewportRight = viewportLeft + (visualViewport?.width || window.innerWidth);
      const viewportBottom = viewportTop + (visualViewport?.height || window.innerHeight);
      const visibleLeft = Math.max(stageRect.left + 6, viewportLeft + 8);
      const visibleRight = Math.min(stageRect.right - 6, viewportRight - 8);
      const visibleTop = Math.max(stageRect.top + 6, viewportTop + 8);
      const visibleBottom = Math.min(stageRect.bottom - 6, viewportBottom - 8);
      const availableWidth = Math.max(0, visibleRight - visibleLeft);
      const availableHeight = Math.max(0, visibleBottom - visibleTop);
      contextMenu.style.minWidth = `${Math.min(172, availableWidth)}px`;
      contextMenu.style.maxWidth = `${availableWidth}px`;
      contextMenu.style.maxHeight = `${availableHeight}px`;
      const menuRect = contextMenu.getBoundingClientRect();
      const fittedLeft = Math.min(
        Math.max(menuRect.left, visibleLeft),
        Math.max(visibleLeft, visibleRight - menuRect.width)
      );
      const fittedTop = Math.min(
        Math.max(menuRect.top, visibleTop),
        Math.max(visibleTop, visibleBottom - menuRect.height)
      );
      contextMenu.style.left = `${fittedLeft - stageRect.left}px`;
      contextMenu.style.top = `${fittedTop - stageRect.top}px`;
    }
    function fitVisibleMarkerContextMenus() {
      [markerContextMenu, modalMarkerContextMenu].forEach(contextMenu => {
        if (!contextMenu.hidden) fitMarkerContextMenu(contextMenu);
      });
    }
    function updateCommentByteCounter(input) {
      const limitedValue = limitCommentToByteLength(input.value);
      if (input.value !== limitedValue) input.value = limitedValue;
      const counter = input.nextElementSibling;
      counter.textContent = `${commentByteLength(input.value)} / ${MAX_MARKER_COMMENT_BYTES} B`;
    }
    function showCommentEditor(contextMenu, marker) {
      if (!isCommentableMarker(marker)) return;
      const actionList = contextMenu.querySelector("[data-marker-action-list]");
      const editor = contextMenu.querySelector("[data-marker-comment-editor]");
      const inputEn = contextMenu.querySelector('[data-marker-comment-input="en"]');
      const inputKo = contextMenu.querySelector('[data-marker-comment-input="ko"]');
      state.commentMarkerId = marker.id;
      actionList.hidden = true;
      editor.hidden = false;
      inputEn.value = marker.commentEn || marker.comment || "";
      inputKo.value = marker.commentKo || "";
      renderCommentImageOptions(contextMenu, markerCommentImageIds(marker));
      updateCommentByteCounter(inputEn);
      updateCommentByteCounter(inputKo);
      (state.language === "ko" ? inputKo : inputEn).focus({ preventScroll: true });
      fitMarkerContextMenu(contextMenu);
    }
    function saveMarkerComment(marker, comments, imageIds) {
      if (!isCommentableMarker(marker)) return;
      const en = normalizeMarkerComment(comments.en);
      const ko = normalizeMarkerComment(comments.ko);
      const resolvedImageIds = [...new Set(imageIds)]
        .filter(imageId => COMMENT_IMAGES_BY_ID.has(imageId))
        .slice(0, MAX_COMMENT_IMAGES);
      if (en) marker.commentEn = en;
      else delete marker.commentEn;
      if (ko) marker.commentKo = ko;
      else delete marker.commentKo;
      delete marker.comment;
      if (resolvedImageIds.length) marker.commentImages = resolvedImageIds;
      else delete marker.commentImages;
      delete marker.commentImage;
      persistMarkerLayout(en || ko || resolvedImageIds.length ? "commentSaved" : "commentRemoved", { touchMap: true });
      renderMarkers();
    }
    function hideMarkerContextMenu() {
      markerContextMenu.hidden = true;
      modalMarkerContextMenu.hidden = true;
      resetCommentEditor(markerContextMenu);
      resetCommentEditor(modalMarkerContextMenu);
      state.contextMarkerId = null;
      state.commentMarkerId = null;
    }
    function hideAnnotationContextMenu() {
      annotationContextMenu.hidden = true;
      modalAnnotationContextMenu.hidden = true;
      state.contextAnnotationId = null;
    }
    function updateDrawingState() {
      const isDrawing = Boolean(state.drawing);
      mapStage.classList.toggle("is-drawing", isDrawing);
      modalMapStage.classList.toggle("is-drawing", isDrawing);
    }
    function cancelDrawing() {
      if (!state.drawing) return;
      state.drawing = null;
      updateDrawingState();
      renderMarkers();
    }
    function startAimHereDrawing(tankMarker) {
      if (!isTankMarker(tankMarker)) return;
      state.drawing = {
        type: "aimHere",
        parentTankId: tankMarker.id,
        startX: tankMarker.x,
        startY: tankMarker.y,
        endX: tankMarker.x,
        endY: tankMarker.y
      };
      hideAnnotationContextMenu();
      updateDrawingState();
      renderMarkers();
      setMarkerStatus("aimHerePrompt");
    }
    function startRouteDrawing() {
      if (!state.selected) return;
      if (hiddenMarkerTypes.has(markerTypeIdentity("route"))) {
        setMarkerStatus("routeHidden");
        return;
      }
      state.drawing = { type: "route", points: [], endX: null, endY: null };
      hideAnnotationContextMenu();
      updateDrawingState();
      renderMarkers();
      setMarkerStatus("routeStartPrompt");
    }
    function updateDrawingPreview(position) {
      if (!state.drawing || !position) return;
      if (state.drawing.type === "route" && !state.drawing.points.length) return;
      state.drawing.endX = position.x;
      state.drawing.endY = position.y;
      renderMarkers();
    }
    function completeDrawing(position) {
      if (!state.drawing || !position) return false;
      const drawing = state.drawing;
      if (drawing.type === "route") {
        drawing.points.push({ x: position.x, y: position.y });
        drawing.endX = position.x;
        drawing.endY = position.y;
        renderMarkers();
        setMarkerStatus(drawing.points.length === 1 ? "routeEndPrompt" : "routeContinuePrompt");
        return true;
      }
      drawing.endX = position.x;
      drawing.endY = position.y;
      currentAnnotations().push({ id: createLayoutId(), ...drawing });
      state.drawing = null;
      updateDrawingState();
      persistMarkerLayout(drawing.type === "aimHere" ? "aimHereDrawn" : "routeDrawn", { touchMap: true });
      renderMarkers();
      return true;
    }
    function finishRouteDrawing() {
      const drawing = state.drawing;
      if (!drawing || drawing.type !== "route") return false;
      if (drawing.points.length >= 2) {
        currentAnnotations().push({ id: createLayoutId(), type: "route", points: drawing.points.map(point => ({ x: point.x, y: point.y })) });
        state.drawing = null;
        updateDrawingState();
        persistMarkerLayout("routeDrawn", { touchMap: true });
        renderMarkers();
      } else {
        cancelDrawing();
        setMarkerStatus("routeCancelled");
      }
      return true;
    }
    function updateMarkerContextActions(contextMenu, marker) {
      const tankActions = contextMenu.querySelector("[data-tank-marker-actions]");
      const tankOptions = contextMenu.querySelector("[data-tank-marker-options]");
      const roleActions = contextMenu.querySelector("[data-role-marker-actions]");
      const tankMarker = linkedTankMarker(marker);
      tankActions.hidden = !state.editMode || !tankMarker;
      roleActions.hidden = !state.editMode || !tankMarker;
      contextMenu.querySelector("[data-marker-tool='aimHere']").hidden = !state.editMode || !tankMarker;
      contextMenu.querySelector("[data-marker-action='addComment']").hidden = !state.editMode || !isCommentableMarker(marker);
      contextMenu.querySelector("[data-marker-action='delete']").hidden = !state.editMode;
      if (!state.editMode || !tankMarker) return;
      const tankGroup = tankMarker.type.endsWith("Red") ? "red" : "standard";
      tankOptions.replaceChildren(...TANK_MARKER_TYPE_GROUPS[tankGroup].map(type => {
        const button = document.createElement("button");
        button.className = "marker-context-action tank-type";
        button.type = "button";
        button.dataset.tankMarkerType = type;
        button.setAttribute("role", "menuitemradio");
        button.setAttribute("aria-pressed", String(type === tankMarker.type));
        const icon = document.createElement("img");
        icon.src = markerIconPath({ type }, markerTypes.get(type)?.icon || "");
        icon.alt = "";
        const label = document.createElement("span");
        label.textContent = t(type);
        button.append(icon, label);
        return button;
      }));
      const selectedRoleMarker = linkedRoleMarker(tankMarker);
      roleActions.querySelectorAll("[data-marker-role]").forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.markerRole === selectedRoleMarker?.type));
      });
    }
    function showMarkerContextMenu(event, markerButton, contextMenu = markerContextMenu, stage = mapStage) {
      const stageRect = stage.getBoundingClientRect();
      hideAnnotationContextMenu();
      resetCommentEditor(contextMenu);
      state.contextMarkerId = markerButton.dataset.markerId;
      markerContextMenu.hidden = contextMenu !== markerContextMenu;
      modalMarkerContextMenu.hidden = contextMenu !== modalMarkerContextMenu;
      updateMarkerContextActions(contextMenu, currentMarkers().find(marker => marker.id === state.contextMarkerId));
      contextMenu.hidden = false;
      const left = Math.min(Math.max(6, event.clientX - stageRect.left), stageRect.width - contextMenu.offsetWidth - 6);
      const top = Math.min(Math.max(6, event.clientY - stageRect.top), stageRect.height - contextMenu.offsetHeight - 6);
      contextMenu.style.left = `${left}px`;
      contextMenu.style.top = `${top}px`;
      fitMarkerContextMenu(contextMenu);
    }
    function showAnnotationContextMenu(event, annotationButton, contextMenu = annotationContextMenu, stage = mapStage) {
      const stageRect = stage.getBoundingClientRect();
      hideMarkerContextMenu();
      state.contextAnnotationId = annotationButton.dataset.annotationId;
      const annotation = currentAnnotations().find(item => item.id === state.contextAnnotationId);
      annotationContextMenu.hidden = contextMenu !== annotationContextMenu;
      modalAnnotationContextMenu.hidden = contextMenu !== modalAnnotationContextMenu;
      const dangerRouteAction = contextMenu.querySelector("[data-annotation-action='dangerRoute']");
      const dangerRouteDivider = contextMenu.querySelector("[data-danger-route-divider]");
      const isRoute = annotation?.type === "route";
      dangerRouteAction.hidden = !isRoute;
      dangerRouteDivider.hidden = !isRoute;
      dangerRouteAction.setAttribute("aria-checked", String(Boolean(annotation?.dangerRoute)));
      contextMenu.hidden = false;
      const left = Math.min(Math.max(6, event.clientX - stageRect.left), stageRect.width - contextMenu.offsetWidth - 6);
      const top = Math.min(Math.max(6, event.clientY - stageRect.top), stageRect.height - contextMenu.offsetHeight - 6);
      contextMenu.style.left = `${left}px`;
      contextMenu.style.top = `${top}px`;
    }
    function toggleLegendMarkerType(type) {
      const key = markerTypeIdentity(type);
      const isHidden = hiddenMarkerTypes.has(key);
      if (isHidden) hiddenMarkerTypes.delete(key);
      else hiddenMarkerTypes.add(key);
      updateLegendVisibility();
      renderMarkers();
      setMarkerStatus(isHidden ? "legendTypeShown" : "legendTypeHidden");
    }
    function syncMarkerLayer(layer = markerLayer, image = mapImage, stage = mapStage) {
      if (!image.naturalWidth || !image.naturalHeight || image.hidden) return;
      const stageRect = stage.getBoundingClientRect();
      const imageRect = image.getBoundingClientRect();
      if (!imageRect.width || !imageRect.height) return;
      const naturalRatio = image.naturalWidth / image.naturalHeight;
      const boxRatio = imageRect.width / imageRect.height;
      let width = imageRect.width;
      let height = imageRect.height;
      let left = imageRect.left;
      let top = imageRect.top;

      if (naturalRatio > boxRatio) {
        height = imageRect.width / naturalRatio;
        top += (imageRect.height - height) / 2;
      } else if (naturalRatio < boxRatio) {
        width = imageRect.height * naturalRatio;
        left += (imageRect.width - width) / 2;
      }
      Object.assign(layer.style, {
        left: `${left - stageRect.left - stage.clientLeft}px`,
        top: `${top - stageRect.top - stage.clientTop}px`,
        width: `${width}px`,
        height: `${height}px`
      });
    }
    function markerPosition(event, layer = markerLayer) {
      const rect = layer.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return null;
      return {
        x: Math.round((x / rect.width) * 10000) / 100,
        y: Math.round((y / rect.height) * 10000) / 100
      };
    }
    function markerRenderZIndex(type) {
      return MARKER_RENDER_Z_INDEX[type] ?? 0;
    }
    function isMarkerPlacementEnabled(type) {
      return !PLACEMENT_DISABLED_MARKER_TYPES.has(type);
    }
    function routePoints(annotation) {
      if (Array.isArray(annotation.points)) return annotation.points;
      const { startX, startY, endX, endY } = annotation;
      return [startX, startY, endX, endY].every(Number.isFinite)
        ? [{ x: startX, y: startY }, { x: endX, y: endY }]
        : [];
    }
    function renderAnnotation(layer, annotation, isPreview = false) {
      if (annotation.type === "route") {
        renderRouteAnnotation(layer, annotation, isPreview);
        return;
      }
      renderAnnotationSegment(layer, annotation, isPreview);
    }
    function renderRouteAnnotation(layer, annotation, isPreview = false) {
      const points = routePoints(annotation);
      if (points.length < 2) return;
      const width = layer.clientWidth;
      const height = layer.clientHeight;
      const renderedPoints = points.map(point => ({
        x: (Number(point.x) / 100) * width,
        y: (Number(point.y) / 100) * height
      }));
      if (renderedPoints.some(point => !Number.isFinite(point.x) || !Number.isFinite(point.y))) return;
      const routeScale = Math.min(width, height) / MAP_ROUTE_REFERENCE_SIZE;
      const drawing = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      drawing.classList.add("map-annotation", "route-line");
      if (annotation.dangerRoute) drawing.classList.add("is-danger-route");
      drawing.classList.toggle("is-special-dark-annotation", usesSpecialDarkAnnotationStyle(annotation));
      if (isPreview) drawing.classList.add("is-preview");
      drawing.classList.toggle("is-dimmed", !isPreview && Boolean(state.focusedTankMarkerId));
      drawing.dataset.annotationId = annotation.id || "preview";
      drawing.setAttribute("viewBox", `0 0 ${width} ${height}`);
      drawing.setAttribute("preserveAspectRatio", "none");
      drawing.setAttribute("role", "button");
      drawing.setAttribute("aria-label", t(annotation.type));
      const route = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
      route.setAttribute("points", renderedPoints.map(point => `${point.x},${point.y}`).join(" "));
      route.setAttribute("stroke-width", String(ROUTE_BASE_STROKE * routeScale));
      route.setAttribute("stroke-dasharray", `${ROUTE_BASE_DASH_LENGTH * routeScale} ${ROUTE_BASE_DASH_GAP * routeScale}`);
      drawing.append(route);
      layer.append(drawing);
    }
    function renderAnnotationSegment(layer, annotation, isPreview = false) {
      const startX = Number(annotation.startX);
      const startY = Number(annotation.startY);
      const endX = Number(annotation.endX);
      const endY = Number(annotation.endY);
      if (![startX, startY, endX, endY].every(Number.isFinite)) return;
      const width = layer.clientWidth;
      const height = layer.clientHeight;
      const mapScale = Math.min(width, height) / MAP_DRAWING_REFERENCE_SIZE;
      const fromX = (startX / 100) * width;
      const fromY = (startY / 100) * height;
      const toX = (endX / 100) * width;
      const toY = (endY / 100) * height;
      const length = Math.hypot(toX - fromX, toY - fromY);
      if (length < 1) return;
      const angle = Math.atan2(toY - fromY, toX - fromX) * (180 / Math.PI);
      const drawing = document.createElement("button");
      drawing.type = "button";
      drawing.className = `map-annotation ${annotation.type === "aimHere" ? "aim-arrow" : "route-line"}${annotation.type === "route" && annotation.dangerRoute ? " is-danger-route" : ""}${isPreview ? " is-preview" : ""}`;
      drawing.classList.toggle("is-special-dark-annotation", usesSpecialDarkAnnotationStyle(annotation));
      drawing.classList.toggle("is-dimmed", !isPreview && Boolean(state.focusedTankMarkerId) && annotation.parentTankId !== state.focusedTankMarkerId);
      drawing.dataset.annotationId = annotation.id || "preview";
      drawing.style.left = `${fromX}px`;
      drawing.style.width = `${length}px`;
      drawing.style.transform = `rotate(${angle}deg)`;
      drawing.setAttribute("aria-label", t(annotation.type));
      const strokeWidth = AIM_ARROW_BASE_STROKE * mapScale;
      const scaledHeadLength = AIM_ARROW_HEAD_BASE_LENGTH * mapScale;
      const headLength = Math.min(scaledHeadLength, length);
      const headHeight = AIM_ARROW_HEAD_BASE_HEIGHT * mapScale * (headLength / scaledHeadLength);
      const arrowHeight = Math.max(strokeWidth, headHeight);
      drawing.style.height = `${arrowHeight}px`;
      drawing.style.top = `${fromY - (arrowHeight / 2)}px`;
      drawing.style.transformOrigin = `0 ${arrowHeight / 2}px`;
      const shaft = document.createElement("span");
      shaft.className = "aim-arrow-shaft";
      shaft.style.top = `${(arrowHeight - strokeWidth) / 2}px`;
      shaft.style.height = `${strokeWidth}px`;
      shaft.style.width = `${Math.max(0, length - headLength)}px`;
      const arrowHead = document.createElement("span");
      arrowHead.className = "aim-arrow-head";
      arrowHead.setAttribute("aria-hidden", "true");
      arrowHead.style.left = `${Math.max(0, length - headLength)}px`;
      arrowHead.style.top = `${(arrowHeight - headHeight) / 2}px`;
      arrowHead.style.borderTopWidth = `${headHeight / 2}px`;
      arrowHead.style.borderBottomWidth = `${headHeight / 2}px`;
      arrowHead.style.borderLeftWidth = `${headLength}px`;
      drawing.append(shaft, arrowHead);
      layer.append(drawing);
    }
    function renderAnnotationLayer(layer, image) {
      layer.replaceChildren();
      if (!state.selected || image.hidden || !layer.clientWidth || !layer.clientHeight) return;
      currentAnnotations().forEach(annotation => {
        if (!ANNOTATION_TYPES.has(annotation.type) || isAnnotationHidden(annotation)) return;
        renderAnnotation(layer, annotation);
      });
      if (!state.drawing) return;
      if (state.drawing.type !== "route") {
        renderAnnotation(layer, state.drawing, true);
        return;
      }
      const points = state.drawing.points.map(point => ({ x: point.x, y: point.y }));
      const lastPoint = points.at(-1);
      if (lastPoint && Number.isFinite(state.drawing.endX) && Number.isFinite(state.drawing.endY) && (lastPoint.x !== state.drawing.endX || lastPoint.y !== state.drawing.endY)) {
        points.push({ x: state.drawing.endX, y: state.drawing.endY });
      }
      renderAnnotation(layer, { id: "preview", type: "route", points }, true);
    }
    function renderMapOverlayLayer(layer, image) {
      layer.replaceChildren();
      if (!state.selected || image.hidden || !layer.clientWidth || !layer.clientHeight) return;
      currentMapOverlays().forEach(overlayConfig => {
        if (hiddenMarkerTypes.has(markerTypeIdentity(overlayConfig.type))) return;
        const overlayMap = state.selected;
        let fileIndex = overlayConfig.files.findIndex(file => !unavailableMapOverlayFiles.has(mapOverlayIdentity(overlayMap, file)));
        if (fileIndex < 0) return;
        const overlay = document.createElement("img");
        overlay.className = "map-area-overlay";
        overlay.classList.toggle("is-dimmed", Boolean(state.focusedTankMarkerId));
        overlay.alt = "";
        const loadOverlayFile = () => {
          overlay.src = mapOverlayPath(overlayMap, overlayConfig.files[fileIndex]);
        };
        overlay.addEventListener("error", () => {
          unavailableMapOverlayFiles.add(mapOverlayIdentity(overlayMap, overlayConfig.files[fileIndex]));
          fileIndex = overlayConfig.files.findIndex((file, index) => index > fileIndex && !unavailableMapOverlayFiles.has(mapOverlayIdentity(overlayMap, file)));
          if (fileIndex < 0) {
            overlay.remove();
            return;
          }
          loadOverlayFile();
        });
        loadOverlayFile();
        layer.append(overlay);
      });
    }
    function renderMarkerLayer(layer, image) {
      layer.replaceChildren();
      if (!state.selected || image.hidden) return;
      const markerSize = MAP_MARKER_BASE_SIZE * (Math.min(layer.clientWidth, layer.clientHeight) / MAP_MARKER_REFERENCE_SIZE);
      const localMarkers = currentMarkers();
      const markers = state.commentLinkMarkerData
        ? localMarkers.map(marker => marker.id === state.commentLinkMarkerId ? state.commentLinkMarkerData : marker)
        : localMarkers;
      const linkedDefaultMarker = state.commentLinkMarkerData && !localMarkers.some(marker => marker.id === state.commentLinkMarkerId)
        ? [state.commentLinkMarkerData]
        : [];
      [...markers, ...linkedDefaultMarker].forEach(marker => {
        const type = markerTypes.get(marker.type);
        const x = Number(marker.x);
        const y = Number(marker.y);
        if (!type || !Number.isFinite(x) || !Number.isFinite(y) || isMarkerHidden(marker)) return;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "map-marker";
        button.dataset.markerId = marker.id;
        button.dataset.markerType = marker.type;
        const belongsToFocusedTank = marker.id === state.focusedTankMarkerId || marker.parentTankId === state.focusedTankMarkerId;
        button.classList.toggle("is-dimmed", Boolean(state.focusedTankMarkerId) && !belongsToFocusedTank);
        button.draggable = state.editMode && isMarkerPlacementEnabled(marker.type);
        button.style.left = `${Math.min(100, Math.max(0, x))}%`;
        button.style.top = `${Math.min(100, Math.max(0, y))}%`;
        button.style.zIndex = String(markerRenderZIndex(marker.type));
        button.dataset.markerPriority = String(markerRenderZIndex(marker.type));
        const markerLabel = t(marker.type);
        if (state.editMode) {
          const editTitle = t("markerEditTitle");
          button.title = editTitle;
          button.setAttribute("aria-label", `${markerLabel} — ${editTitle}`);
        } else {
          button.setAttribute("aria-label", markerLabel);
          if (isTankMarker(marker) || markerHasComment(marker)) button.setAttribute("aria-pressed", String(marker.id === state.focusedTankMarkerId));
        }
        const icon = document.createElement("img");
        icon.src = markerIconPath(marker, type.icon);
        icon.alt = "";
        icon.classList.toggle("is-special-role-marker", usesSpecialMarkerStyle() && isRoleMarker(marker));
        icon.style.width = `${markerSize}px`;
        icon.style.height = `${markerSize}px`;
        button.append(icon);
        if (marker.label) {
          const label = document.createElement("span");
          label.className = "vector-marker-label";
          label.textContent = marker.label;
          button.append(label);
          button.setAttribute("aria-label", `${markerLabel} — ${marker.label}`);
        }
        if (markerHasComment(marker) && !state.editMode) {
          button.classList.add("has-comment");
          if (usesMobileCommentLayout()) {
            button.setAttribute("aria-controls", markerCommentPopover.id);
            button.setAttribute("aria-expanded", String(state.focusedTankMarkerId === marker.id));
          } else {
            button.setAttribute("aria-describedby", markerCommentPopover.id);
          }
          button.addEventListener("mouseenter", () => {
            if (!usesMobileCommentLayout()) showMarkerCommentPopover(button, marker, { pinned: state.focusedTankMarkerId === marker.id });
          });
          button.addEventListener("mouseleave", () => hideMarkerCommentPopover(button));
          button.addEventListener("focus", () => {
            if (!usesMobileCommentLayout()) showMarkerCommentPopover(button, marker, { pinned: state.focusedTankMarkerId === marker.id });
          });
          button.addEventListener("blur", () => hideMarkerCommentPopover(button));
        }
        layer.append(button);
      });
      // Nearby spawn points can share a label position; only offset the label,
      // never the marker or replay geometry.
      const labelBoxes = [];
      layer.querySelectorAll(".vector-marker-label").forEach(label => {
        let box = label.getBoundingClientRect();
        let offset = 0;
        while (offset < 100 && labelBoxes.some(other => box.left < other.right + 3 && box.right > other.left - 3 && box.top < other.bottom + 3 && box.bottom > other.top - 3)) {
          offset += 18;
          label.style.marginTop = `${offset}px`;
          box = label.getBoundingClientRect();
        }
        labelBoxes.push(box);
      });
    }
    const workInProgressMaps = new Map();
    const wipStorageKey = "maptactic-wip-overrides";
    const retiredWipMapsKey = "maptactic-retired-wip-maps-20260929";
    let wipOverrides = {};
    try {
      const saved = JSON.parse(localStorage.getItem(wipStorageKey) || "{}");
      if (saved && typeof saved === "object" && !Array.isArray(saved)) wipOverrides = saved;
      if (localStorage.getItem(retiredWipMapsKey) !== "1") {
        delete wipOverrides["darwin-hill"];
        delete wipOverrides["battle-of-hurtgen-forest"];
        localStorage.setItem(wipStorageKey, JSON.stringify(wipOverrides));
        localStorage.setItem(retiredWipMapsKey, "1");
      }
    } catch (error) { console.warn("WIP preferences could not be loaded.", error); }
    const wipToggle = document.createElement("button");
    wipToggle.type = "button";
    wipToggle.className = "marker-tool";
    wipToggle.hidden = true;
    modalToggleEditor.after(wipToggle);
    function isMapWorkInProgress() {
      const slug = state.selected?.slug;
      if (typeof wipOverrides[slug] === "boolean") return wipOverrides[slug];
      const config = workInProgressMaps.get(slug);
      return Boolean(config && (!config.variations || config.variations.includes(state.selected?.variationId)));
    }
    wipToggle.addEventListener("click", () => {
      if (!dialog.open || !state.editMode || !state.selected) return;
      wipOverrides[state.selected.slug] = !isMapWorkInProgress();
      try { localStorage.setItem(wipStorageKey, JSON.stringify(wipOverrides)); }
      catch (error) { console.warn("WIP preferences could not be saved.", error); setMarkerStatus("storageError"); }
      renderMarkers();
    });
    fetch("/assets/data/wip-maps.json", { cache: "no-store" })
      .then(response => { if (!response.ok) throw new Error("WIP configuration unavailable"); return response.json(); })
      .then(entries => {
        if (!Array.isArray(entries) || !entries.every(entry => typeof entry === "string" || (
          entry && typeof entry.slug === "string" && ["white", "black"].includes(entry.color)
          && (entry.variations === undefined || (Array.isArray(entry.variations) && entry.variations.every(id => typeof id === "string")))
        ))) throw new Error("Invalid WIP configuration");
        entries.forEach(entry => workInProgressMaps.set(
          typeof entry === "string" ? entry : entry.slug,
          typeof entry === "string" ? { color: "white" } : entry
        ));
        renderMarkers();
      })
      .catch(error => console.warn(error));
    function renderWorkInProgress(stage, image) {
      let layer = stage.querySelector(".map-wip-layer");
      const visible = isMapWorkInProgress() && !image.hidden;
      if (!layer && !visible) return;
      if (!layer) {
        layer = document.createElement("div");
        layer.className = "map-wip-layer";
        const notice = document.createElement("img");
        notice.src = "/Legend/WIP.webp";
        notice.draggable = false;
        layer.append(notice);
        stage.append(layer);
      }
      layer.hidden = !visible;
      layer.firstElementChild.style.filter = workInProgressMaps.get(state.selected?.slug)?.color === "black" ? "brightness(0)" : "none";
      layer.firstElementChild.alt = state.language === "ko" ? "공략 준비 중" : "Tactical guide under construction";
      if (visible) syncMarkerLayer(layer, image, stage);
    }
    function renderMarkers() {
      updateMarkerColorToggle();
      wipToggle.hidden = !dialog.open || !state.editMode;
      wipToggle.textContent = state.language === "ko" ? "공사 중 표시" : "WIP overlay";
      wipToggle.setAttribute("aria-pressed", String(isMapWorkInProgress()));
      wipToggle.title = state.language === "ko" ? "이 지도의 모든 팀과 모드에 적용 · 이 브라우저에 저장" : "Applies to all teams and modes on this map · Saved in this browser";
      renderWorkInProgress(mapStage, mapImage);
      renderWorkInProgress(modalMapStage, modalImage);
      hideMarkerCommentPopover(null, { force: true });
      const focusedTankMarker = state.commentLinkMarkerId === state.focusedTankMarkerId && state.commentLinkMarkerData
        ? state.commentLinkMarkerData
        : currentMarkers().find(marker => marker.id === state.focusedTankMarkerId);
      if (state.focusedTankMarkerId && ((!isTankMarker(focusedTankMarker) && !markerHasComment(focusedTankMarker)) || isMarkerHidden(focusedTankMarker))) state.focusedTankMarkerId = null;
      syncMarkerLayer(mapOverlayLayer, mapImage, mapStage);
      renderMapOverlayLayer(mapOverlayLayer, mapImage);
      syncMarkerLayer(annotationLayer, mapImage, mapStage);
      renderAnnotationLayer(annotationLayer, mapImage);
      syncMarkerLayer(markerLayer, mapImage, mapStage);
      renderMarkerLayer(markerLayer, mapImage);
      if (dialog.open) {
        syncMarkerLayer(modalMapCloseLayer, modalImage, modalMapStage);
        syncMarkerLayer(modalMapOverlayLayer, modalImage, modalMapStage);
        renderMapOverlayLayer(modalMapOverlayLayer, modalImage);
        syncMarkerLayer(modalAnnotationLayer, modalImage, modalMapStage);
        renderAnnotationLayer(modalAnnotationLayer, modalImage);
        syncMarkerLayer(modalMarkerLayer, modalImage, modalMapStage);
        renderMarkerLayer(modalMarkerLayer, modalImage);
      }
      const activeFocusedTank = !state.editMode && (state.commentLinkMarkerId === state.focusedTankMarkerId && state.commentLinkMarkerData
        ? state.commentLinkMarkerData
        : currentMarkers().find(marker => marker.id === state.focusedTankMarkerId));
      const commentSource = activeFocusedTank?.id === state.commentLinkMarkerId && state.commentLinkMarkerData
        ? state.commentLinkMarkerData
        : activeFocusedTank;
      vectorEditor?.refresh();
      if (!markerHasComment(commentSource)) return;
      const activeMarkerLayer = dialog.open ? modalMarkerLayer : markerLayer;
      const focusedMarkerButton = [...activeMarkerLayer.querySelectorAll(".map-marker")]
        .find(button => button.dataset.markerId === activeFocusedTank.id);
      const initialMediaId = commentSource === state.commentLinkMarkerData ? state.commentLinkMediaId : null;
      if (focusedMarkerButton) showMarkerCommentPopover(focusedMarkerButton, commentSource, { pinned: true, initialMediaId });
    }
    function renderMarkerPlacement(movedMarker) {
      const surfaces = [{ layer: markerLayer, image: mapImage, drawings: annotationLayer }];
      if (dialog.open) surfaces.push({ layer: modalMarkerLayer, image: modalImage, drawings: modalAnnotationLayer });
      const movedMarkers = new Map(linkedMarkers(movedMarker).map(marker => [marker.id, marker]));
      surfaces.forEach(({ layer, image, drawings }) => {
        if (image.hidden) return;
        if (movedMarker) {
          // Keep the native drag source attached until the browser ends the drag.
          // Only the tank and its attached role markers need new coordinates.
          layer.querySelectorAll(".map-marker").forEach(button => {
            const marker = movedMarkers.get(button.dataset.markerId);
            if (!marker) return;
            button.style.left = `${marker.x}%`;
            button.style.top = `${marker.y}%`;
          });
          if (linkedAimAnnotations(movedMarker).length) renderAnnotationLayer(drawings, image);
        } else {
          renderMarkerLayer(layer, image);
        }
      });
    }
    let editorToolsCollapsed = false;
    const editorToolToggles = [toggleEditor, modalToggleEditor].map(modeButton => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "marker-tool editor-tools-toggle";
      button.hidden = true;
      modeButton.after(button);
      button.addEventListener("click", () => {
        editorToolsCollapsed = !editorToolsCollapsed;
        updateMarkerEditor();
      });
      return button;
    });
    function updateMarkerEditor() {
      mapViewer.classList.remove("is-editing");
      editorToolToggles.forEach(button => {
        button.hidden = !state.editMode || !dialog.contains(button);
        button.textContent = state.language === "ko"
          ? (editorToolsCollapsed ? "편집 도구 펼치기" : "편집 도구 접기")
          : (editorToolsCollapsed ? "Show editing tools" : "Hide editing tools");
        button.setAttribute("aria-expanded", String(!editorToolsCollapsed));
        button.parentElement.classList.toggle("is-tools-collapsed", state.editMode && editorToolsCollapsed);
      });
      dialog.classList.toggle("is-editing", state.editMode);
      toggleEditor.setAttribute("aria-pressed", String(state.editMode));
      modalToggleEditor.setAttribute("aria-pressed", String(state.editMode));
      const editorLabel = t(state.editMode ? "finishEditing" : "editMarkers");
      const editorNote = t(state.editMode ? "editorActive" : "editorIdle");
      toggleEditor.textContent = editorLabel;
      modalToggleEditor.textContent = editorLabel;
      markerEditorNote.textContent = editorNote;
      modalMarkerEditorNote.textContent = editorNote;
      markerEditorNote.hidden = true;
      modalMarkerEditorNote.hidden = !state.editMode;
      copyLink.hidden = state.editMode;
      editorActions.forEach(action => {
        const mobileResetAction = usesMobileDeviceLayout() && action.hasAttribute("data-mobile-reset-action");
        action.hidden = mobileResetAction ? false : !state.editMode || !dialog.contains(action);
      });
      allLegendItems().forEach(item => {
        const placementEnabled = isLegendPlacementEnabled(item.dataset.markerType);
        const drawingTool = isDrawingTool(item.dataset.markerType);
        item.draggable = state.editMode && dialog.contains(item) && placementEnabled;
        item.classList.toggle("is-placement-disabled", state.editMode && !placementEnabled && !drawingTool);
        item.setAttribute("aria-disabled", String(state.editMode && !placementEnabled && !drawingTool));
      });
    }
    function setEditorMode(enabled) {
      if (enabled && (!dialog.open || usesMobileDeviceLayout())) return;
      if (!enabled) {
        cancelDrawing();
        closeTacticalSummaryEditor();
      }
      state.editMode = enabled;
      state.focusedTankMarkerId = null;
      clearCommentLinkTarget();
      hideMarkerContextMenu();
      updateMarkerEditor();
      updateSelectedMapDetails();
      renderMarkers();
      setMarkerStatus();
    }
    function syncMobileEditingAvailability() {
      const mobile = usesMobileDeviceLayout();
      $("#editor-disclosure").hidden = true;
      toggleEditor.hidden = true;
      modalToggleEditor.hidden = mobile;
      if (mobile && state.editMode) setEditorMode(false);
    }
    function migrateLayoutCommentImages(layout) {
      let migrated = false;
      Object.values(layout?.markers || {}).forEach(markers => {
        if (!Array.isArray(markers)) return;
        markers.forEach(marker => {
          if (!marker || typeof marker !== "object" || Array.isArray(marker)) return;
          const imageIds = markerCommentImageIds(marker);
          const currentImageIds = Array.isArray(marker.commentImages) ? marker.commentImages : [];
          const needsMigration = Object.prototype.hasOwnProperty.call(marker, "commentImage")
            || (imageIds.length ? JSON.stringify(currentImageIds) !== JSON.stringify(imageIds) : Object.prototype.hasOwnProperty.call(marker, "commentImages"));
          if (!needsMigration) return;
          if (imageIds.length) marker.commentImages = imageIds;
          else delete marker.commentImages;
          delete marker.commentImage;
          migrated = true;
        });
      });
      return migrated;
    }
    function canonicalExportMarkers() {
      return Object.fromEntries(Object.entries(markerLayout.markers || {}).map(([key, markers]) => [
        key,
        markers.map(marker => {
          const exportedMarker = structuredClone(marker);
          const imageIds = markerCommentImageIds(marker);
          if (imageIds.length) exportedMarker.commentImages = imageIds;
          else delete exportedMarker.commentImages;
          delete exportedMarker.commentImage;
          return exportedMarker;
        })
      ]));
    }
    async function exportMarkerLayoutData() {
      const exportData = {
        version: markerLayout.version,
        mapUpdated: markerLayout.mapUpdated || {},
        mapUpdatedAt: markerLayout.mapUpdatedAt || {},
        tacticalSummaries: markerLayout.tacticalSummaries || {},
        markers: canonicalExportMarkers(),
        annotations: markerLayout.annotations,
        vectorGroups: markerLayout.vectorGroups || {},
        ...(markerLayout.updatedAt ? { updatedAt: markerLayout.updatedAt } : {}),
        exportedAt: new Date().toISOString()
      };
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
      if (typeof window.showSaveFilePicker === "function") {
        try {
          const fileHandle = await window.showSaveFilePicker({
            suggestedName: DEFAULT_MARKER_LAYOUT_FILENAME,
            types: [{ description: "JSON files", accept: { "application/json": [".json"] } }]
          });
          const writable = await fileHandle.createWritable();
          await writable.write(blob);
          await writable.close();
          setMarkerStatus("exportedJson");
        } catch (error) {
          if (error?.name !== "AbortError") setMarkerStatus("exportFailed");
        }
        return;
      }
      const url = URL.createObjectURL(blob);
      const download = document.createElement("a");
      download.href = url;
      download.download = DEFAULT_MARKER_LAYOUT_FILENAME;
      document.body.append(download);
      download.click();
      download.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
      setMarkerStatus("exportedJson");
    }
    function validateImportedMarkerLayout(data, { migrateLegacyCommentImages = true } = {}) {
      if (!data || typeof data !== "object" || Array.isArray(data) || data.version !== MARKER_LAYOUT_VERSION || !data.markers || typeof data.markers !== "object" || Array.isArray(data.markers) || (data.mapUpdated !== undefined && (!data.mapUpdated || typeof data.mapUpdated !== "object" || Array.isArray(data.mapUpdated))) || (data.mapUpdatedAt !== undefined && (!data.mapUpdatedAt || typeof data.mapUpdatedAt !== "object" || Array.isArray(data.mapUpdatedAt))) || (data.tacticalSummaries !== undefined && (!data.tacticalSummaries || typeof data.tacticalSummaries !== "object" || Array.isArray(data.tacticalSummaries))) || (data.annotations !== undefined && (!data.annotations || typeof data.annotations !== "object" || Array.isArray(data.annotations)))) {
        throw new Error("Invalid marker layout.");
      }
      const layout = {
        version: MARKER_LAYOUT_VERSION,
        mapUpdated: Object.fromEntries(maps.map(map => [map.name, map.updated])),
        mapUpdatedAt: {},
        tacticalSummaries: {},
        markers: {},
        annotations: {}
      };
      Object.entries(data.mapUpdated || {}).forEach(([mapName, updated]) => {
        if (!validMapNames.has(mapName) || typeof updated !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(updated)) throw new Error("Invalid map update date.");
        layout.mapUpdated[mapName] = updated;
      });
      Object.entries(data.mapUpdatedAt || {}).forEach(([mapName, updatedAt]) => {
        if (!validMapNames.has(mapName) || !validMapUpdatedAt(updatedAt)) throw new Error("Invalid map update timestamp.");
        layout.mapUpdatedAt[mapName] = updatedAt;
      });
      Object.entries(data.tacticalSummaries || {}).forEach(([mapName, summary]) => {
        if (!validMapNames.has(mapName) || !summary || typeof summary !== "object" || Array.isArray(summary)) throw new Error("Invalid tactical summary.");
        layout.tacticalSummaries[mapName] = normalizeTacticalSummary(summary,
          maps.find(map => map.name === mapName).variations.map(variation => variation.id));
      });
      let markerCount = 0;
      Object.entries(data.markers).forEach(([key, markers]) => {
        if (!validMarkerLayoutKeys.has(key) || !Array.isArray(markers)) throw new Error("Invalid marker group.");
        const ids = new Set();
        layout.markers[key] = markers.map(marker => {
          const hasParentTankId = Object.prototype.hasOwnProperty.call(marker || {}, "parentTankId");
          const hasComment = Object.prototype.hasOwnProperty.call(marker || {}, "comment");
          const hasCommentEn = Object.prototype.hasOwnProperty.call(marker || {}, "commentEn");
          const hasCommentKo = Object.prototype.hasOwnProperty.call(marker || {}, "commentKo");
          const hasCommentImage = Object.prototype.hasOwnProperty.call(marker || {}, "commentImage");
          const hasCommentImages = Object.prototype.hasOwnProperty.call(marker || {}, "commentImages");
          const validCommentImages = !hasCommentImages || (isCommentableMarker(marker)
            && Array.isArray(marker.commentImages)
            && marker.commentImages.length <= MAX_COMMENT_IMAGES
            && marker.commentImages.every(imageId => Boolean(resolveCommentImageId(imageId)))
            && new Set(marker.commentImages.map(resolveCommentImageId)).size === marker.commentImages.length);
          if (!marker || typeof marker !== "object" || Array.isArray(marker) || typeof marker.id !== "string" || !marker.id || ids.has(marker.id) || !markerTypes.has(marker.type) || !Number.isFinite(marker.x) || !Number.isFinite(marker.y) || marker.x < 0 || marker.x > 100 || marker.y < 0 || marker.y > 100 || (hasParentTankId && (!isRoleMarker(marker) || typeof marker.parentTankId !== "string" || !marker.parentTankId)) || (hasComment && (!isCommentableMarker(marker) || typeof marker.comment !== "string" || commentByteLength(marker.comment) > MAX_MARKER_COMMENT_BYTES)) || (hasCommentEn && (!isCommentableMarker(marker) || typeof marker.commentEn !== "string" || commentByteLength(marker.commentEn) > MAX_MARKER_COMMENT_BYTES)) || (hasCommentKo && (!isCommentableMarker(marker) || typeof marker.commentKo !== "string" || commentByteLength(marker.commentKo) > MAX_MARKER_COMMENT_BYTES)) || (hasCommentImage && (!isCommentableMarker(marker) || typeof marker.commentImage !== "string" || !resolveCommentImageId(marker.commentImage))) || !validCommentImages || (hasCommentImage && hasCommentImages)) {
            throw new Error("Invalid marker.");
          }
          markerCount += 1;
          if (markerCount > MAX_IMPORTED_MARKERS) throw new Error("Too many markers.");
          ids.add(marker.id);
          const importedMarker = { id: marker.id, type: marker.type, x: marker.x, y: marker.y };
          if (marker.label !== undefined) {
            if (!isTankMarker(marker) || typeof marker.label !== "string" || marker.label.length > 80) throw new Error("Invalid marker label.");
            importedMarker.label = marker.label;
          }
          if (hasParentTankId) importedMarker.parentTankId = marker.parentTankId;
          if (hasComment && marker.comment.trim()) importedMarker.comment = normalizeMarkerComment(marker.comment);
          if (hasCommentEn && marker.commentEn.trim()) importedMarker.commentEn = normalizeMarkerComment(marker.commentEn);
          if (hasCommentKo && marker.commentKo.trim()) importedMarker.commentKo = normalizeMarkerComment(marker.commentKo);
          if (hasCommentImages && marker.commentImages.length) importedMarker.commentImages = marker.commentImages.map(resolveCommentImageId);
          if (hasCommentImage) {
            const resolvedImageId = resolveCommentImageId(marker.commentImage);
            if (migrateLegacyCommentImages) importedMarker.commentImages = [resolvedImageId];
            else importedMarker.commentImage = resolvedImageId;
          }
          return importedMarker;
        });
        const attachedTankIds = new Set();
        layout.markers[key].forEach(marker => {
          if (typeof marker.parentTankId !== "string") return;
          const tankMarker = layout.markers[key].find(item => item.id === marker.parentTankId);
          if (!isTankMarker(tankMarker) || attachedTankIds.has(tankMarker.id) || marker.x !== tankMarker.x || marker.y !== tankMarker.y) throw new Error("Invalid role marker.");
          attachedTankIds.add(tankMarker.id);
        });
      });
      let annotationCount = 0;
      let routePointCount = 0;
      Object.entries(data.annotations || {}).forEach(([key, annotations]) => {
        if (!validMarkerLayoutKeys.has(key) || !Array.isArray(annotations)) throw new Error("Invalid drawing group.");
        const ids = new Set();
        layout.annotations[key] = annotations.map(annotation => {
          const hasValidCoordinates = [annotation?.startX, annotation?.startY, annotation?.endX, annotation?.endY].every(value => Number.isFinite(value) && value >= 0 && value <= 100);
          const isAimHere = annotation?.type === "aimHere";
          const hasRoutePoints = Array.isArray(annotation?.points) && annotation.points.length >= 2 && annotation.points.every(point => point && typeof point === "object" && !Array.isArray(point) && Number.isFinite(point.x) && point.x >= 0 && point.x <= 100 && Number.isFinite(point.y) && point.y >= 0 && point.y <= 100);
          const isRoute = annotation?.type === "route";
          const hasLegacyRoute = !isAimHere && hasValidCoordinates;
          const hasDangerRoute = Object.prototype.hasOwnProperty.call(annotation || {}, "dangerRoute");
          if (!annotation || typeof annotation !== "object" || Array.isArray(annotation) || typeof annotation.id !== "string" || !annotation.id || ids.has(annotation.id) || !ANNOTATION_TYPES.has(annotation.type) || (isAimHere && (!hasValidCoordinates || typeof annotation.parentTankId !== "string" || !annotation.parentTankId)) || (!isAimHere && (!hasRoutePoints && !hasLegacyRoute)) || (!isAimHere && Object.prototype.hasOwnProperty.call(annotation, "parentTankId")) || (hasDangerRoute && (!isRoute || typeof annotation.dangerRoute !== "boolean"))) {
            throw new Error("Invalid drawing.");
          }
          const tankMarker = isAimHere ? layout.markers[key]?.find(marker => marker.id === annotation.parentTankId) : null;
          if (isAimHere && (!isTankMarker(tankMarker) || annotation.startX !== tankMarker.x || annotation.startY !== tankMarker.y)) throw new Error("Invalid aim drawing.");
          annotationCount += 1;
          if (annotationCount > MAX_IMPORTED_ANNOTATIONS) throw new Error("Too many drawings.");
          if (hasRoutePoints) {
            routePointCount += annotation.points.length;
            if (routePointCount > MAX_IMPORTED_ROUTE_POINTS) throw new Error("Too many route points.");
          }
          ids.add(annotation.id);
          if (isAimHere) return { id: annotation.id, type: annotation.type, parentTankId: annotation.parentTankId, startX: annotation.startX, startY: annotation.startY, endX: annotation.endX, endY: annotation.endY };
          const importedRoute = hasRoutePoints
            ? { id: annotation.id, type: annotation.type, points: annotation.points.map(point => ({ x: point.x, y: point.y })) }
            : { id: annotation.id, type: annotation.type, startX: annotation.startX, startY: annotation.startY, endX: annotation.endX, endY: annotation.endY };
          if (annotation.dangerRoute) importedRoute.dangerRoute = true;
          return importedRoute;
        });
      });
      layout.vectorGroups = validateVectorGroups(data.vectorGroups, layout, validMarkerLayoutKeys);
      return layout;
    }
    function validatePastedMarkerLayout(candidate, key) {
      validatePastedView(candidate, key, validateImportedMarkerLayout, {
        markers: MAX_IMPORTED_MARKERS,
        annotations: MAX_IMPORTED_ANNOTATIONS,
        routePoints: MAX_IMPORTED_ROUTE_POINTS,
        vectorGroups: 5000,
        vectorPoints: 50000
      });
    }
    function applyMarkerLayout(importedLayout) {
      const replacement = structuredClone(importedLayout);
      markerLayout.version = replacement.version;
      markerLayout.mapUpdated = replacement.mapUpdated;
      markerLayout.mapUpdatedAt = replacement.mapUpdatedAt;
      markerLayout.tacticalSummaries = replacement.tacticalSummaries;
      markerLayout.markers = replacement.markers;
      markerLayout.annotations = replacement.annotations;
      markerLayout.vectorGroups = replacement.vectorGroups || {};
      delete markerLayout.sync;
      delete markerLayout.updatedAt;
      hiddenMarkers.clear();
      hiddenAnnotations.clear();
      hiddenMarkerTypes.clear();
      hideMarkerContextMenu();
      hideAnnotationContextMenu();
      updateLegendVisibility();
      updateSelectedMapDetails();
      renderMarkers();
    }
    async function importDefaultMarkerLayout() {
      if (!upstreamMarkerLayout) throw new Error("Default marker layout could not be loaded.");
      applyMarkerLayout(upstreamMarkerLayout);
      markLayoutAsLocalEdits(markerLayout, upstreamMarkerLayout, mapNames, upstreamMarkerLayoutRevision);
    }
    async function importMarkerLayoutFile(file) {
      if (!file || file.size > 16 * 1024 * 1024) {
        setMarkerStatus("invalidJson");
        return;
      }
      try {
        const imported = validateImportedMarkerLayout(JSON.parse(await file.text()));
        const isReplay = Object.values(imported.vectorGroups || {}).some(groups =>
          groups.some(group => group.source?.replayId));
        if (isReplay) {
          await vectorEditor.addFile(file);
          return;
        }
        applyMarkerLayout(imported);
        if (upstreamMarkerLayout) {
          markLayoutAsLocalEdits(markerLayout, upstreamMarkerLayout, mapNames, upstreamMarkerLayoutRevision);
        }
        persistMarkerLayout("importedJson");
      } catch (error) {
        setMarkerStatus("invalidJson");
      }
    }
    function requestMarkerLayoutImport() {
      markerLayoutImportFile.value = "";
      markerLayoutImportFile.click();
    }

    function mapPath(map, team) {
      const image = map.sharedImage || map.teamImages?.[team] || `${team}.webp`;
      return `/img/${encodeAssetPath(map.folder)}/${encodeURIComponent(image)}`;
    }
    function visibleMaps() {
      const term = state.query.trim().toLocaleLowerCase("ko");
      return maps.filter(map => !term || `${map.name} ${map.aliases}`.toLocaleLowerCase("ko").includes(term));
    }
    function renderList() {
      const displayed = visibleMaps();
      $("#map-count").textContent = state.language === "ko" ? `${displayed.length}개 맵` : `${displayed.length} map${displayed.length === 1 ? "" : "s"}`;
      if (!displayed.length) {
        mapList.innerHTML = `<p class="empty-state">${t("noResults")}</p>`;
        return;
      }
      mapList.innerHTML = displayed.map(map => {
        const selectedVariation = state.selected?.name === map.name ? state.selected : expandMapVariation(map);
        return `
        <a class="map-card ${state.selected?.name === map.name ? "active" : ""}" href="/maps/${map.slug}/" data-map="${map.name}">
          <span class="map-card-content"><span class="map-card-name">${mapLabel(map)}</span><span class="map-variation-tag">${mapVariationLabel(selectedVariation)}</span></span><span class="map-card-arrow" aria-hidden="true">→</span>
        </a>`;
      }).join("");
    }
    function currentMapUrl() {
      if (!state.selected) return null;
      const url = new URL(`/maps/${state.selected.slug}/`, window.location.origin);
      url.searchParams.set("team", state.team.toLowerCase());
      url.searchParams.set("mode", state.selected.variationId);
      return url;
    }
    function updateUrl(historyMode = "replace") {
      if (!state.selected) return;
      const url = currentMapUrl();
      window.history[`${historyMode}State`]({}, "", url);
      updateMapDocumentMetadata();
    }
    function copyTextFallback(value) {
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.append(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      textarea.remove();
      if (!copied) throw new Error("Copy command failed");
    }
    async function copyCurrentMapLink() {
      const url = currentMapUrl();
      if (!url) return;
      window.clearTimeout(copyLinkFeedbackTimer);
      copyLink.classList.remove("copied", "failed");
      try {
        if (navigator.clipboard?.writeText) {
          try {
            await navigator.clipboard.writeText(url.href);
          } catch (error) {
            copyTextFallback(url.href);
          }
        } else {
          copyTextFallback(url.href);
        }
        copyLink.classList.add("copied");
        copyLinkLabel.textContent = t("linkCopied");
      } catch (error) {
        copyLink.classList.add("failed");
        copyLinkLabel.textContent = t("copyLinkFailed");
      }
      copyLinkFeedbackTimer = window.setTimeout(() => {
        copyLink.classList.remove("copied", "failed");
        copyLinkLabel.textContent = t("copyLink");
      }, 2200);
    }
    function setCommentMediaLinkButtonState(button, status = "ready") {
      const icons = {
        ready: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.72"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.72-1.72"/></svg>',
        copied: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>',
        failed: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 4h.01"/></svg>'
      };
      const label = status === "copied" ? t("linkCopied") : status === "failed" ? t("copyLinkFailed") : t("shareCommentMedia");
      button.dataset.status = status;
      button.setAttribute("aria-label", label);
      button.title = label;
      button.innerHTML = icons[status];
    }
    async function copyCommentMediaLink(button, marker, carousel) {
      const deployed = deployedCommentMarker(marker);
      const media = carousel?._commentImages?.[carousel._commentImageIndex];
      if (!deployed || !media || !markerCommentImageIds(deployed).includes(media.id)) return;
      const url = currentMapUrl();
      if (!url) return;
      url.searchParams.set("marker", marker.id);
      url.searchParams.set("media", media.id);
      try {
        if (navigator.clipboard?.writeText) {
          try { await navigator.clipboard.writeText(url.href); }
          catch (error) { copyTextFallback(url.href); }
        } else {
          copyTextFallback(url.href);
        }
        setCommentMediaLinkButtonState(button, "copied");
      } catch (error) {
        setCommentMediaLinkButtonState(button, "failed");
      }
      window.clearTimeout(button._shareFeedbackTimer);
      button._shareFeedbackTimer = window.setTimeout(() => {
        if (button.isConnected) setCommentMediaLinkButtonState(button);
      }, 2200);
    }
    function createCommentMediaLinkButton(marker, carousel) {
      if (!deployedCommentMarker(marker)) return null;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "map-marker-comment-share";
      setCommentMediaLinkButtonState(button);
      button.addEventListener("pointerdown", event => event.stopPropagation());
      button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        void copyCommentMediaLink(button, marker, carousel);
      });
      return button;
    }
    function setModalMapSource() {
      if (!state.selected) return;
      modalImage.hidden = true;
      renderWorkInProgress(modalMapStage, modalImage);
      modalMapCloseLayer.hidden = true;
      modalMapOverlayLayer.replaceChildren();
      modalAnnotationLayer.replaceChildren();
      modalMarkerLayer.replaceChildren();
      modalImage.alt = `${mapLabel(state.selected)} ${mapVariationLabel(state.selected)} ${state.team}`;
      modalImage.src = mapPath(state.selected, state.team);
      $("#modal-title").textContent = `${mapLabel(state.selected)} · ${mapVariationLabel(state.selected)} · ${state.team.toUpperCase()} ${t("teamLabel")}`;
    }
    function selectMap(map, team = state.team, variationId, { historyMode = "replace", syncUrl = true } = {}) {
      const baseMap = findBaseMap(map);
      const preferredVariationId = variationId || (state.selected?.name === baseMap.name ? state.selected.variationId : null);
      cancelDrawing();
      state.focusedTankMarkerId = null;
      clearCommentLinkTarget();
      state.selected = expandMapVariation(baseMap, preferredVariationId);
      state.team = team;
      hideMarkerContextMenu();
      updateSelectedMapDetails();
      updateLegendVisibility();
      document.querySelectorAll(".team-button").forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.team === team));
      });
      mapImage.hidden = true;
      renderWorkInProgress(mapStage, mapImage);
      mapStage.classList.remove("loaded", "load-error");
      mapOverlayLayer.replaceChildren();
      markerLayer.replaceChildren();
      annotationLayer.replaceChildren();
      imageStatus.textContent = t("loading");
      mapImage.alt = `${mapLabel(state.selected)} ${mapVariationLabel(state.selected)} ${team}`;
      mapImage.src = mapPath(state.selected, team);
      if (dialog.open) setModalMapSource();
      renderList();
      if (syncUrl) updateUrl(historyMode);
    }
    function activateCommentLinkTarget() {
      const target = state.commentLinkPending;
      if (!target || !state.selected) return false;
      const deployedMarker = upstreamMarkerLayout?.markers?.[currentMarkerKey()]?.find(item => item.id === target.markerId);
      const marker = deployedMarker;
      if (!isTankMarker(marker) || !deployedMarker || !markerCommentImageIds(deployedMarker).includes(target.mediaId)) {
        state.commentLinkPending = null;
        return false;
      }
      state.commentLinkPending = null;
      state.commentLinkMarkerId = marker.id;
      state.commentLinkMediaId = target.mediaId;
      state.commentLinkRevealMarkerId = marker.id;
      state.commentLinkMarkerData = deployedMarker;
      state.focusedTankMarkerId = marker.id;
      renderMarkers();
      window.requestAnimationFrame(() => {
        const markerButton = markerLayer.querySelector(`.map-marker[data-marker-id="${CSS.escape(marker.id)}"]`);
        markerButton?.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
      });
      return true;
    }
    function setTeam(team) {
      if (state.selected) selectMap(state.selected, team);
    }
    function restoreFromUrl() {
      const params = new URLSearchParams(window.location.search);
      const routeMatch = window.location.pathname.match(/^\/maps\/([^/]+)\/?$/);
      const routeSlug = routeMatch ? decodeURIComponent(routeMatch[1]) : null;
      const legacyName = params.get("map");
      const correctedLegacyName = LEGACY_MAP_NAMES.get(legacyName) || legacyName;
      const routeMap = maps.find(item => item.slug === routeSlug);
      const legacyMap = maps.find(item => item.name === correctedLegacyName);
      const variationId = params.get("mode") || params.get("variation");
      const team = params.get("team")?.toLowerCase() === "blue" ? "Blue" : "Red";
      const markerId = params.get("marker");
      const mediaId = resolveCommentImageId(params.get("media"));
      const commentLinkTarget = markerId && markerId.length <= 180 && mediaId ? { markerId, mediaId } : null;
      if (routeMap) {
        selectMap(routeMap, team, variationId, { syncUrl: false });
      } else if (legacyMap) {
        selectMap(legacyMap, team, variationId);
      } else {
        updateLibraryDocumentMetadata();
        const defaultMap = maps.find(item => item.name === "Darwin Hill") || maps[0];
        selectMap(defaultMap, team, variationId, { syncUrl: false });
      }
      state.commentLinkPending = commentLinkTarget;
    }
    function resetHiddenMarkersForCurrentMap() {
      const markerKey = currentMarkerKey();
      if (!markerKey) return;
      [...hiddenMarkers].filter(id => id.startsWith(`${markerKey}|`)).forEach(id => hiddenMarkers.delete(id));
      [...hiddenAnnotations].filter(id => id.startsWith(`${markerKey}|`)).forEach(id => hiddenAnnotations.delete(id));
      [...hiddenMarkerTypes].filter(id => id.startsWith(`${markerKey}|`)).forEach(id => hiddenMarkerTypes.delete(id));
      updateLegendVisibility();
      renderMarkers();
      setMarkerStatus("hiddenReset");
    }
    function useLatestDefaultForCurrentMap() {
      if (!state.selected || !upstreamMarkerLayout || !window.confirm(t("confirmUseLatestMap"))) return;
      const mapName = state.selected.name;
      acceptUpstreamMap(markerLayout, upstreamMarkerLayout, mapNames, mapName, upstreamMarkerLayoutRevision);
      const mapPrefix = `${mapName}::`;
      for (const hiddenItems of [hiddenMarkers, hiddenAnnotations, hiddenMarkerTypes]) {
        [...hiddenItems].filter(id => id.startsWith(mapPrefix)).forEach(id => hiddenItems.delete(id));
      }
      hideMarkerContextMenu();
      hideAnnotationContextMenu();
      updateLegendVisibility();
      updateSelectedMapDetails();
      renderMarkers();
      persistMarkerLayout("latestMapApplied");
    }
    async function resetAllPlacedMarkers() {
      if (!window.confirm(t("confirmResetAll"))) return;
      try {
        const resetUrl = new URL("/assets/data/maptactic.json", window.location.origin);
        resetUrl.searchParams.set("reset", String(Date.now()));
        const response = await fetch(resetUrl, { cache: "no-store" });
        if (!response.ok) throw new Error(`Default marker layout request failed: ${response.status}`);
        const latestDefaultLayout = validateImportedMarkerLayout(await response.json(), { migrateLegacyCommentImages: false });
        upstreamMarkerLayout = latestDefaultLayout;
        upstreamMarkerLayoutRevision = sourceRevision(latestDefaultLayout);
        applyMarkerLayout(latestDefaultLayout);
        markLayoutAsLocalEdits(markerLayout, latestDefaultLayout, mapNames, upstreamMarkerLayoutRevision);
        persistMarkerLayout("defaultLayoutRestored");
      } catch (error) {
        console.error("Default marker layout reset failed.", error);
        setMarkerStatus("defaultLayoutLoadError");
      }
    }
    function deleteAllPlacedMarkers() {
      if (!window.confirm(t("confirmDeleteAllMarkers"))) return;
      markerLayout.markers = {};
      markerLayout.annotations = {};
      if (upstreamMarkerLayout) {
        markLayoutAsLocalEdits(markerLayout, upstreamMarkerLayout, mapNames, upstreamMarkerLayoutRevision);
      }
      hiddenMarkers.clear();
      hiddenAnnotations.clear();
      hiddenMarkerTypes.clear();
      state.focusedTankMarkerId = null;
      clearCommentLinkTarget();
      state.drawing = null;
      updateDrawingState();
      hideMarkerContextMenu();
      hideAnnotationContextMenu();
      updateLegendVisibility();
      renderMarkers();
      persistMarkerLayout("allMarkersDeleted");
    }
    function bindMarkerLayer(layer, stage, contextMenu) {
      layer.addEventListener("click", event => {
        if (state.editMode) return;
        const markerButton = event.target.closest(".map-marker");
        if (!markerButton) return;
        const marker = state.commentLinkMarkerData?.id === markerButton.dataset.markerId
          ? state.commentLinkMarkerData
          : currentMarkers().find(item => item.id === markerButton.dataset.markerId);
        if (!isTankMarker(marker) && !markerHasComment(marker)) return;
        event.preventDefault();
        event.stopPropagation();
        hideMarkerContextMenu();
        hideAnnotationContextMenu();
        clearCommentLinkTarget();
        state.focusedTankMarkerId = state.focusedTankMarkerId === marker.id ? null : marker.id;
        renderMarkers();
      });
      layer.addEventListener("dragstart", event => {
        const marker = event.target.closest(".map-marker");
        if (!state.editMode || !marker || !isMarkerPlacementEnabled(marker.dataset.markerType) || !event.dataTransfer) {
          event.preventDefault();
          return;
        }
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("application/x-maptactic-marker-id", marker.dataset.markerId);
        event.dataTransfer.setData("text/plain", marker.dataset.markerId);
      });
      layer.addEventListener("contextmenu", event => {
        const markerButton = event.target.closest(".map-marker");
        if (!markerButton) return;
        event.preventDefault();
        showMarkerContextMenu(event, markerButton, contextMenu, stage);
      });
    }
    function bindMarkerStage(stage, layer, drawingLayer) {
      stage.addEventListener("pointermove", event => {
        if (!state.drawing) return;
        updateDrawingPreview(markerPosition(event, drawingLayer));
      });
      stage.addEventListener("click", event => {
        if (event.target.closest?.(".modal-map-close")) return;
        if (!state.drawing) return;
        const position = markerPosition(event, drawingLayer);
        if (!completeDrawing(position)) return;
        event.preventDefault();
        event.stopPropagation();
      }, true);
      stage.addEventListener("contextmenu", event => {
        if (state.drawing?.type !== "route") return;
        event.preventDefault();
        event.stopPropagation();
        finishRouteDrawing();
      }, true);
      stage.addEventListener("dragover", event => {
        if (!state.editMode || !event.dataTransfer) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = Array.from(event.dataTransfer.types).includes("application/x-maptactic-marker-id") ? "move" : "copy";
      });
      stage.addEventListener("drop", event => {
        if (!state.editMode || !event.dataTransfer) return;
        event.preventDefault();
        const position = markerPosition(event, layer);
        if (!position) return;
        const markerId = event.dataTransfer.getData("application/x-maptactic-marker-id");
        const markerType = event.dataTransfer.getData("application/x-maptactic-marker-type");
        const markers = currentMarkers();
        const existingMarker = markers.find(marker => marker.id === markerId);
        if (existingMarker) {
          if (!isMarkerPlacementEnabled(existingMarker.type)) return;
          existingMarker.x = position.x;
          existingMarker.y = position.y;
          if (isTankMarker(existingMarker)) {
            syncLinkedRoleMarkerPosition(existingMarker);
            syncLinkedAimAnnotationPosition(existingMarker);
          }
          hiddenMarkers.delete(markerIdentity(existingMarker));
        } else if (markerTypes.has(markerType) && isMarkerPlacementEnabled(markerType)) {
          markers.push({
            id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
            type: markerType,
            x: position.x,
            y: position.y
          });
        } else {
          return;
        }
        persistMarkerLayout("savedLocally", { touchMap: true });
        renderMarkerPlacement(existingMarker);
      });
    }
    function bindMarkerContextMenu(contextMenu) {
      contextMenu.addEventListener("click", event => {
        const tankType = event.target.closest("[data-tank-marker-type]")?.dataset.tankMarkerType;
        const roleType = event.target.closest("[data-marker-role]")?.dataset.markerRole;
        const drawingTool = event.target.closest("[data-marker-tool]")?.dataset.markerTool;
        const action = event.target.closest("[data-marker-action]")?.dataset.markerAction;
        const commentAction = event.target.closest("[data-marker-comment-action]")?.dataset.markerCommentAction;
        if (!state.contextMarkerId) return;
        const marker = currentMarkers().find(item => item.id === state.contextMarkerId);
        if (tankType && marker) {
          const tankMarker = linkedTankMarker(marker);
          if (tankMarker) changeTankMarkerType(tankMarker, tankType);
          hideMarkerContextMenu();
          return;
        }
        if (roleType && marker) {
          const tankMarker = linkedTankMarker(marker);
          if (tankMarker) applyRoleMarker(tankMarker, roleType);
          hideMarkerContextMenu();
          return;
        }
        if (drawingTool === "aimHere" && marker) {
          const tankMarker = linkedTankMarker(marker);
          if (tankMarker) startAimHereDrawing(tankMarker);
          hideMarkerContextMenu();
          return;
        }
        if (action === "addComment" && marker) {
          showCommentEditor(contextMenu, marker);
          return;
        }
        if (commentAction === "save" && marker && marker.id === state.commentMarkerId) {
          saveMarkerComment(
            marker,
            { en: contextMenu.querySelector('[data-marker-comment-input="en"]').value, ko: contextMenu.querySelector('[data-marker-comment-input="ko"]').value },
            selectedCommentImageIds(contextMenu.querySelector("[data-marker-comment-image-picker]"))
          );
          hideMarkerContextMenu();
          return;
        }
        if (commentAction === "cancel") {
          hideMarkerContextMenu();
          return;
        }
        if (!action) return;
        if (action === "hide" && marker) hideMarker(marker);
        if (action === "delete") deleteMarker(state.contextMarkerId);
        hideMarkerContextMenu();
      });
    }
    function bindAnnotationLayer(layer, stage, contextMenu) {
      layer.addEventListener("contextmenu", event => {
        if (!state.editMode) return;
        const annotationButton = event.target.closest(".map-annotation:not(.is-preview)");
        if (!annotationButton) return;
        event.preventDefault();
        showAnnotationContextMenu(event, annotationButton, contextMenu, stage);
      });
    }
    function bindAnnotationContextMenu(contextMenu) {
      contextMenu.addEventListener("click", event => {
        const action = event.target.closest("[data-annotation-action]")?.dataset.annotationAction;
        if (!action || !state.contextAnnotationId) return;
        const annotation = currentAnnotations().find(item => item.id === state.contextAnnotationId);
        if (action === "dangerRoute" && annotation) toggleDangerRoute(annotation);
        if (action === "hide" && annotation) hideAnnotation(annotation);
        if (action === "delete") deleteAnnotation(state.contextAnnotationId);
        hideAnnotationContextMenu();
      });
    }
    let mapModalScrollLock = null;
    function lockPageScrollForMapModal() {
      if (mapModalScrollLock) return;
      const bodyStyle = document.body.style;
      mapModalScrollLock = {
        x: window.scrollX,
        y: window.scrollY,
        position: bodyStyle.position,
        top: bodyStyle.top,
        left: bodyStyle.left,
        right: bodyStyle.right,
        width: bodyStyle.width,
        overflow: bodyStyle.overflow
      };
      document.documentElement.classList.add("map-modal-open");
      document.body.classList.add("map-modal-open");
      bodyStyle.position = "fixed";
      bodyStyle.top = `-${mapModalScrollLock.y}px`;
      bodyStyle.left = `-${mapModalScrollLock.x}px`;
      bodyStyle.right = "0";
      bodyStyle.width = "100%";
      bodyStyle.overflow = "hidden";
    }
    function unlockPageScrollForMapModal() {
      if (!mapModalScrollLock) return;
      const lock = mapModalScrollLock;
      const bodyStyle = document.body.style;
      bodyStyle.position = lock.position;
      bodyStyle.top = lock.top;
      bodyStyle.left = lock.left;
      bodyStyle.right = lock.right;
      bodyStyle.width = lock.width;
      bodyStyle.overflow = lock.overflow;
      document.body.classList.remove("map-modal-open");
      window.scrollTo({ left: lock.x, top: lock.y, behavior: "auto" });
      document.documentElement.classList.remove("map-modal-open");
      mapModalScrollLock = null;
    }
    function openMapModal() {
      if (dialog.open) return;
      buildModalLegend();
      const listScrollTop = mapList.scrollTop;
      mapIndex.replaceWith(mapIndexPlaceholder);
      dialog.querySelector(".modal-workspace").prepend(mapIndex);
      lockPageScrollForMapModal();
      try {
        dialog.showModal();
      } catch (error) {
        unlockPageScrollForMapModal();
        throw error;
      }
      mapList.scrollTop = listScrollTop;
      setModalMapSource();
      window.requestAnimationFrame(renderMarkers);
    }

    function syncMapIndexHeight() {
      const viewerHeight = Math.ceil(mapViewer.getBoundingClientRect().height);
      workspace.style.setProperty("--map-index-height", `${viewerHeight}px`);
    }

    if ("ResizeObserver" in window) {
      const mapViewerResizeObserver = new ResizeObserver(syncMapIndexHeight);
      mapViewerResizeObserver.observe(mapViewer);
    }
    syncMapIndexHeight();

    mapList.addEventListener("click", event => {
      const card = event.target.closest("[data-map]");
      if (!card) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectMap(maps.find(map => map.name === card.dataset.map), state.team, undefined, { historyMode: "push" });
    });
    search.addEventListener("input", () => {
      state.query = search.value;
      clearSearch.classList.toggle("visible", Boolean(search.value));
      renderList();
    });
    clearSearch.addEventListener("click", () => { search.value = ""; search.dispatchEvent(new Event("input")); search.focus(); });
    mapVariationSelect.addEventListener("change", () => {
      if (state.selected) selectMap(state.selected, state.team, mapVariationSelect.value);
    });
    modalMapVariationSelect.addEventListener("change", () => {
      if (state.selected) selectMap(state.selected, state.team, modalMapVariationSelect.value);
    });
    copyLink.addEventListener("click", copyCurrentMapLink);
    document.querySelectorAll(".team-button").forEach(button => button.addEventListener("click", () => setTeam(button.dataset.team)));
    languageButtons.forEach(button => button.addEventListener("click", () => setLanguage(button.dataset.language)));
    themeToggles.forEach(button => button.addEventListener("click", () => setTheme(state.theme === "dark" ? "light" : "dark")));
    markerColorToggles.forEach(button => button.addEventListener("click", toggleMarkerColor));
    $("#summary-read-more").addEventListener("click", () => {
      const button = $("#summary-read-more");
      button.setAttribute("aria-expanded", String(button.getAttribute("aria-expanded") !== "true"));
      updateSummaryPreview();
    });
    new ResizeObserver(updateSummaryPreview).observe(mapTacticalSummaryCopy);
    toggleEditor.addEventListener("click", () => setEditorMode(!state.editMode));
    modalToggleEditor.addEventListener("click", () => setEditorMode(!state.editMode));
    editMapTacticalSummary.addEventListener("click", openTacticalSummaryEditor);
    cancelMapTacticalSummary.addEventListener("click", closeTacticalSummaryEditor);
    mapTacticalSummaryEditor.addEventListener("submit", event => {
      event.preventDefault();
      saveTacticalSummary();
    });
    saveMarkerLayout.addEventListener("click", () => persistMarkerLayout());
    modalSaveMarkerLayout.addEventListener("click", () => persistMarkerLayout());
    exportMarkerLayout.addEventListener("click", exportMarkerLayoutData);
    modalExportMarkerLayout.addEventListener("click", exportMarkerLayoutData);
    importMarkerLayout.addEventListener("click", requestMarkerLayoutImport);
    modalImportMarkerLayout.addEventListener("click", requestMarkerLayoutImport);
    markerLayoutImportFile.addEventListener("change", () => importMarkerLayoutFile(markerLayoutImportFile.files?.[0]));
    resetHiddenMarkers.addEventListener("click", resetHiddenMarkersForCurrentMap);
    modalResetHiddenMarkers.addEventListener("click", resetHiddenMarkersForCurrentMap);
    resetAllMarkers.addEventListener("click", resetAllPlacedMarkers);
    modalResetAllMarkers.addEventListener("click", resetAllPlacedMarkers);
    deleteAllMarkers.addEventListener("click", deleteAllPlacedMarkers);
    modalDeleteAllMarkers.addEventListener("click", deleteAllPlacedMarkers);
    useLatestMap.addEventListener("click", useLatestDefaultForCurrentMap);
    modalUseLatestMap.addEventListener("click", useLatestDefaultForCurrentMap);
    annotationOpacitySlider.addEventListener("input", () => setAnnotationOpacity(annotationOpacitySlider.value));
    legendItems.forEach(bindLegendItem);
    bindMarkerLayer(markerLayer, mapStage, markerContextMenu);
    bindMarkerLayer(modalMarkerLayer, modalMapStage, modalMarkerContextMenu);
    bindAnnotationLayer(annotationLayer, mapStage, annotationContextMenu);
    bindAnnotationLayer(modalAnnotationLayer, modalMapStage, modalAnnotationContextMenu);
    bindMarkerStage(mapStage, markerLayer, annotationLayer);
    bindMarkerStage(modalMapStage, modalMarkerLayer, modalAnnotationLayer);
    document.querySelectorAll("[data-marker-comment-input]").forEach(input => {
      input.addEventListener("input", () => updateCommentByteCounter(input));
      updateCommentByteCounter(input);
    });
    document.querySelectorAll("[data-marker-comment-image-picker]").forEach(bindCommentImagePicker);
    bindMarkerContextMenu(markerContextMenu);
    bindMarkerContextMenu(modalMarkerContextMenu);
    bindAnnotationContextMenu(annotationContextMenu);
    bindAnnotationContextMenu(modalAnnotationContextMenu);
    // Run before map selection/drag handlers can stop event propagation.
    document.addEventListener("pointerdown", event => {
      if (event.button !== 0) return;
      if (!markerContextMenu.contains(event.target) && !modalMarkerContextMenu.contains(event.target)) hideMarkerContextMenu();
      if (!annotationContextMenu.contains(event.target) && !modalAnnotationContextMenu.contains(event.target)) hideAnnotationContextMenu();
    }, true);
    document.addEventListener("click", event => {
      const clickedComment = markerCommentPopover.contains(event.target) || markerCommentImagePreview.contains(event.target);
      const clickedMapBackground = event.target.closest?.(".map-stage, .modal-map-stage") && !event.target.closest?.(".map-marker");
      const shouldCloseFocusedComment = usesMobileCommentLayout() ? clickedMapBackground : !clickedComment;
      if (!state.editMode && state.focusedTankMarkerId && !clickedComment && shouldCloseFocusedComment) {
        closeFocusedTankComment();
      }
      if (!markerContextMenu.contains(event.target) && !modalMarkerContextMenu.contains(event.target)) hideMarkerContextMenu();
      if (!annotationContextMenu.contains(event.target) && !modalAnnotationContextMenu.contains(event.target)) hideAnnotationContextMenu();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        const previewWasOpen = !markerCommentImagePreview.hidden;
        hideMarkerCommentImagePreview({ restoreFocus: previewWasOpen });
        if (!previewWasOpen && usesMobileCommentLayout()) closeFocusedTankComment({ restoreFocus: true });
        cancelDrawing();
        hideMarkerContextMenu();
        hideAnnotationContextMenu();
      }
    });
    document.addEventListener("scroll", () => {
      if (markerCommentPopoverAnchor) positionMarkerCommentPopover(markerCommentPopoverAnchor);
      if (!markerCommentImagePreview.hidden) positionMarkerCommentImagePreview();
      fitVisibleMarkerContextMenus();
    }, true);
    mapImage.addEventListener("load", () => {
      mapImage.hidden = false;
      mapStage.classList.add("loaded");
      if (!activateCommentLinkTarget()) renderMarkers();
    });
    mapImage.addEventListener("error", () => {
      mapStage.classList.add("load-error");
      mapOverlayLayer.replaceChildren();
      annotationLayer.replaceChildren();
      markerLayer.replaceChildren();
      imageStatus.textContent = t("imageError");
    });
    modalImage.addEventListener("load", () => {
      modalImage.hidden = false;
      modalMapCloseLayer.hidden = false;
      renderMarkers();
    });
    modalImage.addEventListener("error", () => {
      modalMapCloseLayer.hidden = true;
      modalMapOverlayLayer.replaceChildren();
      modalAnnotationLayer.replaceChildren();
      modalMarkerLayer.replaceChildren();
    });
    window.addEventListener("resize", () => {
      renderMarkers();
      fitVisibleMarkerContextMenus();
    });
    // Editor toolbars change the modal's available height without resizing the
    // window. Recompute the object-fit image rectangle after layout settles;
    // otherwise markers keep the previous letterbox offset.
    let mapGeometryFrame = 0;
    const mapGeometryObserver = new ResizeObserver(() => {
      if (mapGeometryFrame) return;
      mapGeometryFrame = requestAnimationFrame(() => {
        mapGeometryFrame = 0;
        renderMarkers();
      });
    });
    [mapStage, mapImage, modalMapStage, modalImage].forEach(element => mapGeometryObserver.observe(element));
    MOBILE_COMMENT_LAYOUT_QUERY.addEventListener("change", renderMarkers);
    MOBILE_DEVICE_QUERY.addEventListener("change", () => {
      syncMobileEditingAvailability();
      renderMarkers();
    });
    window.visualViewport?.addEventListener("resize", () => {
      fitVisibleMarkerContextMenus();
      if (markerCommentPopoverAnchor) positionMarkerCommentPopover(markerCommentPopoverAnchor);
      if (!markerCommentImagePreview.hidden) positionMarkerCommentImagePreview();
    });
    window.visualViewport?.addEventListener("scroll", () => {
      fitVisibleMarkerContextMenus();
      if (markerCommentPopoverAnchor) positionMarkerCommentPopover(markerCommentPopoverAnchor);
      if (!markerCommentImagePreview.hidden) positionMarkerCommentImagePreview();
    });
    window.addEventListener("popstate", restoreFromUrl);
    mapImage.addEventListener("click", () => {
      if (!state.selected || mapImage.hidden) return;
      if (usesMobileCommentLayout() && state.focusedTankMarkerId) {
        closeFocusedTankComment();
        return;
      }
      openMapModal();
    });
    $(".close-modal").addEventListener("click", () => dialog.close());
    $(".modal-map-close").addEventListener("click", event => {
      event.stopPropagation();
      dialog.close();
    });
    dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => {
      setEditorMode(false);
      const listScrollTop = mapList.scrollTop;
      mapIndexPlaceholder.replaceWith(mapIndex);
      mapList.scrollTop = listScrollTop;
      syncMapIndexHeight();
      mountAnnotationOpacityControl(annotationOpacityMainSlot);
      cancelDrawing();
      state.focusedTankMarkerId = null;
      clearCommentLinkTarget();
      hideMarkerContextMenu();
      hideAnnotationContextMenu();
      modalMapOverlayLayer.replaceChildren();
      modalAnnotationLayer.replaceChildren();
      modalMarkerLayer.replaceChildren();
      unlockPageScrollForMapModal();
      renderMarkers();
    });
    setAnnotationOpacity(state.annotationOpacity, { persist: false });
    let startupStatusKey = null;
    try {
      if (!defaultMarkerLayout) throw new Error("Default marker layout could not be loaded.");
      upstreamMarkerLayout = validateImportedMarkerLayout(defaultMarkerLayout, { migrateLegacyCommentImages: false });
      upstreamMarkerLayoutRevision = sourceRevision(defaultMarkerLayout);
      const useDefaultMarkerLayout = usesMobileDeviceLayout();
      if (!useDefaultMarkerLayout && hadStoredMarkerLayout && !hadMapSyncState) backupMarkerLayout(MARKER_STORAGE_KEY, MARKER_STORAGE_BACKUP_KEY);
      const syncResult = mergeMapLayouts(markerLayout, upstreamMarkerLayout, mapNames, {
        hadStoredLayout: !useDefaultMarkerLayout && hadStoredMarkerLayout,
        sourceRevision: upstreamMarkerLayoutRevision
      });
      markerLayout = syncResult.layout;
      const migratedCommentImages = migrateLayoutCommentImages(markerLayout);
      const migratedUpstreamCommentImages = migrateLayoutCommentImages(upstreamMarkerLayout);
      if (migratedCommentImages || migratedUpstreamCommentImages) {
        const priorConflicts = new Set(syncResult.conflicts);
        markLayoutAsLocalEdits(markerLayout, upstreamMarkerLayout, mapNames, upstreamMarkerLayoutRevision);
        markerLayout.sync.conflicts = markerLayout.sync.dirtyMaps.filter(mapName => priorConflicts.has(mapName));
      }
      startupAppliedDefaultUpdates = !useDefaultMarkerLayout && hadStoredMarkerLayout && syncResult.updatedMaps.length > 0;
      const needsSyncSave = useDefaultMarkerLayout
        || !hadStoredMarkerLayout
        || !hadMapSyncState
        || previousSourceRevision !== upstreamMarkerLayoutRevision
        || previousMapSyncState !== JSON.stringify(markerLayout.sync)
        || startupAppliedDefaultUpdates
        || migratedCommentImages;
      if (needsSyncSave) {
        try {
          saveMarkerLayoutToStorage(MARKER_STORAGE_KEY, markerLayout);
        } catch (error) {
          console.error("Synchronized marker layout could not be saved.", error);
          startupStatusKey = "storageError";
        }
      }
      if (startupAppliedDefaultUpdates && !startupStatusKey) startupStatusKey = "defaultLayoutUpdated";
    } catch (error) {
      console.error("Default marker layout synchronization failed.", error);
      startupStatusKey = "defaultLayoutLoadError";
    }
    vectorEditor = createVectorEditor({
      layout: () => markerLayout,
      key: currentMarkerKey,
      editing: () => dialog.open && state.editMode,
      drawing: () => Boolean(state.drawing),
      language: () => state.language,
      validate: validateImportedMarkerLayout,
      validatePaste: validatePastedMarkerLayout,
      cancelDrawing,
      render: renderMarkers,
      commit: () => persistMarkerLayout("savedLocally", { touchMap: true }),
      export: exportMarkerLayoutData,
      visible: (kind, value) => kind === "m" ? !isMarkerHidden(value) : !hiddenAnnotations.has(annotationIdentity(value)) && !hiddenMarkerTypes.has(markerTypeIdentity(value.type)),
      toolbars: [document.querySelector(".modal-marker-tools")],
      surfaces: [{ stage: modalMapStage, layer: modalMarkerLayer }]
    });
    setLanguage("en");
    syncMobileEditingAvailability();
    restoreFromUrl();
    if (startupStatusKey) setMarkerStatus(startupStatusKey);
    initDiscordMemberCount();
    initDiscordSlidein();

    function initDiscordSlidein() {
      const popup = $("#discord-slidein");
      const closeButton = $("#discord-slidein-close");
      const laterButton = $("#discord-slidein-later");
      const joinLink = $("#discord-slidein-cta");
      if (!popup || !closeButton || !laterButton || !joinLink) return;

      const storageKey = "maptactic-discord-slidein-until-v1";
      const now = Date.now();
      try {
        if (Number(localStorage.getItem(storageKey)) > now) return;
      } catch (error) {
        // Continue without frequency capping if storage is unavailable.
      }

      let activeSeconds = 0;
      let mapExplored = false;
      let shown = false;
      const markMapExplored = event => {
        if (event.target.closest(".map-card")) {
          mapExplored = true;
          maybeShow();
        }
      };
      const maybeShow = () => {
        if (!shown && mapExplored && activeSeconds >= 45) {
          shown = true;
          popup.hidden = false;
        }
      };
      document.addEventListener("click", markMapExplored, true);
      window.setInterval(() => {
        if (document.visibilityState === "visible") {
          activeSeconds += 1;
          maybeShow();
        }
      }, 1000);

      const dismissFor = days => {
        popup.hidden = true;
        try {
          localStorage.setItem(storageKey, String(Date.now() + days * 24 * 60 * 60 * 1000));
        } catch (error) {
          // The dismissed popup stays hidden for this page view.
        }
      };
      closeButton.addEventListener("click", () => dismissFor(1));
      laterButton.addEventListener("click", () => dismissFor(1));
      joinLink.addEventListener("click", () => dismissFor(30));
    }
