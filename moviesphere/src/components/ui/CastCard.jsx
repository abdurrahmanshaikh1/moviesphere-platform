import React from 'react';
import { getProfileUrl } from '../../utils/helpers';

const CastCard = ({ person }) => {
  const { name, character, profile_path } = person;
  return (
    <div className="flex flex-col items-center gap-2 min-w-[80px] max-w-[90px]">
      <div
        className="size-20 rounded-full bg-cover bg-center border-2 border-primary/20 overflow-hidden"
        style={{ backgroundImage: `url(${getProfileUrl(profile_path)})` }}
      />
      <div className="text-center">
        <p className="text-xs font-bold leading-tight truncate w-full max-w-[80px]">{name}</p>
        {character && (
          <p className="text-[10px] text-slate-400 truncate w-full max-w-[80px]">{character}</p>
        )}
      </div>
    </div>
  );
};

export default CastCard;
