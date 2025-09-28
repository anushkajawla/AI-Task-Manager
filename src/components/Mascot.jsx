import React from "react";

function Mascot() {
return (
<div className="bg-white rounded-xl p-4 shadow text-center">
<img src="/assets/panda.png" alt="Panda Mascot" className="mx-auto w-32 h-32 object-contain" />
<p className="mt-2 text-sm text-gray-500">Your productivity buddy!</p>
</div>
);
}

export default Mascot;