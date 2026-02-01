'use client';

import * as React from 'react';
import { format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import { SelectSingleEventHandler } from 'react-day-picker';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Input } from '@/components/ui/input';

interface DatePickerProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function DatePicker({ value, onChange, placeholder, disabled }: DatePickerProps) {
  // We need to parse the string value to a Date object for the calendar
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(
    value && !isNaN(new Date(value).getTime()) ? new Date(value) : undefined
  );
  const [inputValue, setInputValue] = React.useState<string>(value || '');
  const [isPopoverOpen, setIsPopoverOpen] = React.useState(false);
  
  // When the external value prop changes, update our internal state
  React.useEffect(() => {
    setInputValue(value || '');
    if (value && !isNaN(new Date(value).getTime())) {
      setSelectedDate(new Date(value));
    } else {
      setSelectedDate(undefined);
    }
  }, [value]);

  // When a day is picked from the calendar
  const handleDaySelect: SelectSingleEventHandler = (day) => {
    if (day) {
      const formattedDate = format(day, 'MM/dd/yyyy');
      setSelectedDate(day);
      setInputValue(formattedDate);
      onChange(formattedDate); // Propagate change to parent form
      setIsPopoverOpen(false);
    }
  };

  // When user types in the input
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    setInputValue(text);
    onChange(text); // Propagate change to parent form on every keypress
    
    const d = new Date(text);
    // If a valid date is typed, update the calendar's selected date
    if (!isNaN(d.getTime()) && text.length >= 8) {
       setSelectedDate(d);
    } else {
       setSelectedDate(undefined);
    }
  };
  
  // Format the date on blur if it's valid
  const handleInputBlur = () => {
    const d = new Date(inputValue);
    if (!isNaN(d.getTime())) {
        const formatted = format(d, 'MM/dd/yyyy');
        setInputValue(formatted);
        onChange(formatted);
    }
  };

  return (
    <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
      <div className="relative">
        <Input
          type="text"
          placeholder={placeholder || 'mm/dd/yyyy'}
          value={inputValue}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          disabled={disabled}
          className="pr-10"
        />
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            type="button"
            className="absolute right-0 top-0 h-full rounded-l-none px-3 py-2 font-normal"
            disabled={disabled}
            aria-label="Pick a date"
          >
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </Button>
        </PopoverTrigger>
      </div>
      <PopoverContent className="w-auto p-0">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={handleDaySelect}
          initialFocus
          captionLayout="dropdown-buttons"
          fromYear={1950}
          toYear={new Date().getFullYear() + 5}
        />
      </PopoverContent>
    </Popover>
  );
}
