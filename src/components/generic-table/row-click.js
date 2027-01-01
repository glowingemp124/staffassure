const CONTROLS = 'a, button, input, label, [role="button"], .MuiSwitch-root';

/** Opens a row's details from anywhere on it, except its own controls and text being selected. */
export const getRowClickProps = (onOpen) =>
  onOpen && {
    onClick: ({ target, currentTarget }) => {
      const isOwnContent = currentTarget.contains(target) && !target.closest(CONTROLS);
      if (!isOwnContent || window.getSelection().toString()) return;
      // The click focuses the table's scroll area. A dialog would hand focus back to it, which scrolls the page.
      document.activeElement?.blur();
      onOpen();
    },
  };
