const DashboardCard = ({ title, value, icon: Icon, color }) => {
  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl p-5 shadow-sm border border-slate-200 hover:shadow-md transition">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-500 text-sm">{title}</p>
          <h2 className="text-2xl font-semibold text-slate-800 mt-1">
            {value}
          </h2>
        </div>

        <div
          className={`p-3 rounded-xl ${color}`}
        >
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
};

export default DashboardCard;
