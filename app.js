const english = document.documentElement.lang === "en";
const menuLabel = open => english ? (open ? "Close menu" : "Open menu") : (open ? "Закрыть меню" : "Открыть меню");
const menuButton = document.querySelector(".menu-toggle")
const mobileNav = document.querySelector("#mobile-nav")

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true"
  menuButton.setAttribute("aria-expanded", String(!isOpen))
  menuButton.setAttribute("aria-label", menuLabel(!isOpen))
  mobileNav.hidden = isOpen
})

mobileNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileNav.hidden = true
    menuButton.setAttribute("aria-expanded", "false")
    menuButton.setAttribute("aria-label", menuLabel(false))
  })
})

const fleetTapMode = window.matchMedia("(max-width: 900px), (hover: none)")
const fleetReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
const fleetTabs = [...document.querySelectorAll(".fleet-tab")]
const fleetPanel = document.querySelector("#fleet-panel")
const fleetCount = document.querySelector("#fleet-count")
const fleetImage = document.querySelector("#fleet-image")
const fleetDiagramFiles = ["timber", "fitting", "grain", "chip", "gondola", "covered"]
const fleetMetrics = fleetPanel.querySelectorAll(".fleet-visual__metric")
const fleetSpecifications = [
  ["66 т / грузоподъёмность", "109 м³ / объём"],
  ["Контейнеры ISO", "Фитинговые упоры"],
  ["Верхние загрузочные люки", "Нижняя выгрузка"],
  ["64 т / грузоподъёмность", "171 м³ / объём"],
  ["71 т / грузоподъёмность", "120 м³ / объём"],
  ["68,5 т / грузоподъёмность", "161 м³ / объём"],
]
const fleetSpecificationsEn = [
  ["66 t / load capacity", "109 m³ / volume"],
  ["ISO containers", "Container locks"],
  ["Top loading hatches", "Bottom discharge"],
  ["64 t / load capacity", "171 m³ / volume"],
  ["71 t / load capacity", "120 m³ / volume"],
  ["68.5 t / load capacity", "161 m³ / volume"],
]
let selectedFleetIndex = 0
let fleetImageAnimation

function selectFleetTab(index) {
  if (index === selectedFleetIndex) return
  selectedFleetIndex = index
  fleetTabs.forEach((tab, tabIndex) => {
    const active = tabIndex === index
    tab.classList.toggle("is-active", active)
    if (!active) tab.classList.remove("is-tapped")
    tab.setAttribute("aria-selected", String(active))
    tab.tabIndex = active ? 0 : -1
  })
  const tab = fleetTabs[index]
  const wagonIndex = Number(tab.dataset.index)
  const number = tab.querySelector(".fleet-tab__number").textContent
  const count = number + "/06"
  fleetCount.textContent = count
  fleetPanel.setAttribute("aria-labelledby", tab.id)
  fleetMetrics.forEach((metric, metricIndex) => {
    metric.textContent = (english ? fleetSpecificationsEn : fleetSpecifications)[wagonIndex][metricIndex]
  })
  fleetImage.src = `./assets/fleet-static/${fleetDiagramFiles[wagonIndex]}.svg?v=platform132114`
  const name = tab.querySelector("strong").textContent
  fleetImage.alt = `${name} — ${english ? "side and end views" : "вид сбоку и с торца"}`
  fleetImageAnimation?.cancel()
  if (!fleetReducedMotion.matches) {
    fleetImageAnimation = fleetImage.animate(
      [{ opacity: 0.18, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }],
      { duration: 260, easing: "ease-out" }
    )
  }
}

fleetTabs.forEach((tab, index) => {
  tab.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse" && !fleetTapMode.matches) selectFleetTab(index)
  })
  tab.addEventListener("click", (event) => {
    selectFleetTab(index)
    fleetTabs.forEach(item => item.classList.toggle("is-tapped", item === tab && (fleetTapMode.matches || event.pointerType === "touch")))
  })
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return
    event.preventDefault()
    const next = event.key === "Home" ? 0
      : event.key === "End" ? fleetTabs.length - 1
      : (index + (event.key === "ArrowDown" ? 1 : -1) + fleetTabs.length) % fleetTabs.length
    selectFleetTab(next)
    fleetTabs[next].focus()
  })
})

const mapViewport = document.querySelector(".map-viewport")
const mapIllustration = document.querySelector("#map-illustration")
const scaleMap = () => {
  const scale = Math.min(mapViewport.clientWidth / 1044, 1)
  mapIllustration.style.transform = `scale(${scale}) translateX(28px)`
  mapViewport.style.height = `${950 * scale}px`
}

new ResizeObserver(scaleMap).observe(mapViewport)
scaleMap()

const dialog = document.querySelector("#route-request")
document.querySelectorAll('a[href="#route-request"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault()
    dialog.showModal()
  })
})
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close()
})

const routeForm = document.querySelector("#route-form")
const routeResult = document.querySelector("#route-result")
const routeSummary = document.querySelector("#route-summary")
routeForm.addEventListener("submit", (event) => {
  event.preventDefault()
  const data = new FormData(routeForm)
  routeSummary.textContent = english ? `Route: ${data.get("from")} → ${data.get("to")}. Cargo: ${data.get("cargo")}.` : `Маршрут: ${data.get("from")} → ${data.get("to")}. Груз: ${data.get("cargo")}.`
  routeForm.hidden = true
  routeResult.hidden = false
})
dialog.addEventListener("close", () => {
  routeForm.hidden = false
  routeResult.hidden = true
})
