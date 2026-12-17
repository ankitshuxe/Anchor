import React from 'react';
import SegmentedControl from './SegmentedControl';

export default function FilterPills({ options, selected, onSelect, theme }) {
  return (
    <SegmentedControl
      options={options}
      selected={selected}
      onSelect={onSelect}
      theme={theme}
    />
  );
}
