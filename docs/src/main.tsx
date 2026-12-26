import React from 'react'
import ReactDOM from 'react-dom/client'

// Library styles loaded directly from src for instant HMR during development
import '../../src/styles/tokens.css'
import '../../src/styles/themes.css'
import '../../src/styles/motion.css'
import '../../src/styles/base.css'
import '../../src/styles/page.css'
import '../../src/components/Button/button.css'
import '../../src/components/Input/input.css'
import '../../src/components/Select/select.css'
import '../../src/components/Segmented/segmented.css'
import '../../src/components/Switch/switch.css'
import '../../src/components/Selection/selection.css'
import '../../src/components/Tabs/tabs.css'
import '../../src/components/SlidingNav/sliding-nav.css'
import '../../src/components/Group/group.css'
import '../../src/components/Avatar/avatar.css'
import '../../src/components/Progress/progress.css'
import '../../src/components/Table/table.css'
import '../../src/components/CodeBlock/code-block.css'
import '../../src/components/Tooltip/tooltip.css'
import '../../src/components/Slider/slider.css'
import '../../src/components/Pagination/pagination.css'
import '../../src/components/ColorPicker/color-picker.css'
import '../../src/components/DatePicker/date-picker.css'
import '../../src/components/Accordion/accordion.css'
import '../../src/components/Drawer/drawer.css'
import '../../src/components/DropdownMenu/dropdown-menu.css'
import '../../src/components/CommandPalette/command-palette.css'
import '../../src/components/Field/field.css'
import '../../src/components/Alert/alert.css'
import '../../src/components/EmptyState/empty-state.css'
import '../../src/components/Popover/popover.css'
import '../../src/components/Confirm/confirm.css'
import '../../src/components/Tag/tag.css'
import '../../src/components/Combobox/combobox.css'
import '../../src/components/NumberInput/number-input.css'
import '../../src/components/PinInput/pin-input.css'
import '../../src/components/FileDrop/file-drop.css'
import '../../src/components/Spinner/spinner.css'
import '../../src/components/Breadcrumb/breadcrumb.css'
import '../../src/components/Steps/steps.css'
import '../../src/components/Timeline/timeline.css'
import '../../src/components/DescriptionList/description-list.css'
import '../../src/components/Divider/divider.css'
import '../../src/components/Badge/badge.css'
import '../../src/components/Card/card.css'
import '../../src/components/Dialog/dialog.css'
import '../../src/components/Toast/toast.css'
import './site.css'
import './doc/doc.css'
import './home/home.css'

import { VellenProvider } from 'vellen-ui'
import { App } from './App'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <VellenProvider
      defaultTheme="qingxing"
      defaultDensity="comfortable"
      storageKey="vellen-docs-prefs-v2"
    >
      <App />
    </VellenProvider>
  </React.StrictMode>,
)
