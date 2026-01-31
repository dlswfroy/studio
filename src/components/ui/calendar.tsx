"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker, useDayPicker, useNavigation } from "react-day-picker"
import { format } from "date-fns"
import { bn } from "date-fns/locale"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
        month: "space-y-4",
        caption: "flex justify-center pt-1 relative items-center",
        table: "w-full border-collapse space-y-1",
        head_row: "flex",
        head_cell:
          "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
        row: "flex w-full mt-2",
        cell: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-accent/50 [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
        day: cn(
          buttonVariants({ variant: "ghost" }),
          "h-9 w-9 p-0 font-normal aria-selected:opacity-100"
        ),
        day_range_end: "day-range-end",
        day_selected:
          "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
        day_today: "bg-accent text-accent-foreground",
        day_outside:
          "day-outside text-muted-foreground opacity-50 aria-selected:bg-accent/50 aria-selected:text-muted-foreground",
        day_disabled: "text-muted-foreground opacity-50",
        day_range_middle:
          "aria-selected:bg-accent aria-selected:text-accent-foreground",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: () => <ChevronLeft className="h-4 w-4" />,
        IconRight: () => <ChevronRight className="h-4 w-4" />,
        Caption: ({ displayMonth }) => {
          const { fromYear, toYear } = useDayPicker()
          const { goToMonth, nextMonth, previousMonth } = useNavigation()
          
          const from = props.fromYear || fromYear || new Date().getFullYear() - 100;
          const to = props.toYear || toYear || new Date().getFullYear();

          const years: number[] = []
          for(let i = from; i <= to; i++) {
              years.push(i);
          }

          const handleYearChange = (value: string) => {
            const newDate = new Date(displayMonth);
            newDate.setFullYear(parseInt(value));
            goToMonth(newDate);
          }
          
          const handleMonthChange = (value: string) => {
            const newDate = new Date(displayMonth);
            newDate.setMonth(parseInt(value));
            goToMonth(newDate);
          }

          return (
            <div className="flex justify-between items-center">
               <div className="flex items-center gap-1">
                 <Select
                    onValueChange={handleMonthChange}
                    value={String(displayMonth.getMonth())}
                  >
                    <SelectTrigger className="w-auto focus:ring-0">
                      <SelectValue>{format(displayMonth, "MMMM", { locale: bn })}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({length: 12}, (_, i) => (
                        <SelectItem key={i} value={String(i)}>
                          {format(new Date(2024, i), "MMMM", { locale: bn })}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    onValueChange={handleYearChange}
                    value={String(displayMonth.getFullYear())}
                  >
                    <SelectTrigger className="w-[100px] focus:ring-0">
                      <SelectValue>{new Intl.NumberFormat('bn-BD').format(displayMonth.getFullYear())}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        {years.map((year) => (
                           <SelectItem key={year} value={String(year)}>
                                {new Intl.NumberFormat('bn-BD').format(year)}
                           </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
               </div>
               <div className="flex items-center gap-1">
                <Button
                    variant="outline"
                    className="h-8 w-8 px-2"
                    disabled={!previousMonth}
                    onClick={() => previousMonth && goToMonth(previousMonth)}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    className="h-8 w-8 px-2"
                    disabled={!nextMonth}
                    onClick={() => nextMonth && goToMonth(nextMonth)}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
               </div>
            </div>
          )
        },
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
