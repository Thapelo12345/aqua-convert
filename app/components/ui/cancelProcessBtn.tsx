
type PROP={
    btnAction: ()=> void;
}

export default function CancelProcessBtn({ btnAction }: PROP){
return(
<button className="button"
onClick={btnAction}
>
  <span className="liquid"></span>  
  <span className="btn-txt">Cancel Process</span>
</button>
)
}