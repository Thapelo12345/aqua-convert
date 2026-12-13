"use Client";
import Image from "next/image";

function getIcon(iconImage: string | null){
    switch(iconImage){
    case "video":
        return "/icons/history video icons.png";

    case "image":
        return "/icons/history image icons.png"

    case "docs":
        return "/icons/history documents.png";

    default:
        return "/icons/history caution.png";
    }
}//end of get icon

type HISTORYITEM = { 
    fileName: string;
    iconType: string | null;
    date: string,
    time: string,
    dayPeriod: string
};

function getMonth(monthNumber: number){
    switch(monthNumber){
        case 1:
        return "January";

        case 2:
        return "February";

        case 3:
        return "March";

        case 4:
        return "April";

        case 5:
        return "May";

        case 6:
        return "June";

        case 7:
        return "July";

        case 8:
        return "August";

        case 9:
        return "September";

        case 10:
        return "October";

        case 11:
        return "November";

        case 12:
        return "December";
        
        default:
        return "no month";
    }
}

export default function HistoryItem({
     fileName, 
     iconType,
     date,
    time,
    dayPeriod
    }: HISTORYITEM) {

    const [year, monthNumber, day] = date.split("-");
    const formattedDate = `${getMonth(Number(monthNumber))} ${day} ${year}`;

    const timeFormat = `${time} ${dayPeriod}`

  return (
    <div 
    className="flex flex-col items-start w-full"
    >
    <div className="flex flex-row items-start">
    <p className="px-4"><time>{formattedDate}</time></p>
    <p className="px-2"><time>{timeFormat}</time></p>
    </div>

    <div className="flex flex-row flex-nowrap items-start p-2 overflow-hidden">
      <Image
        className="w-9 h-5 rounded-lg px-2"
        src={getIcon(iconType)}
        alt="Icon preview"
        width={30}
        height={20}
        unoptimized
      />

      <h6 className="text-white text-xs max-w-full" 
      style={{textShadow: "0 0 3px black"}}
      title={fileName}>{ fileName }</h6>
    </div>

    <hr className="border-t border-white w-full" />
    <br className=""/>
    </div>
  );
}