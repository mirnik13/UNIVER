import React, { useState } from 'react';

const Squares: React.FC = () => {
  const [count, setCount] = useState<number>(0);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(event.target.value);
    setCount(isNaN(value) ? 0 : value);
  };

  const renderSquares = () => {
    const squares = [];
    for (let i = 0; i < count; i++) {
      squares.push(
        <div
          key={i}
          style={{
            width: '50px',
            height: '50px',
            backgroundColor: 'red',
            margin:'5px',
            display:'inline-block',
          }}
        />
      );
    }
    return squares;
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <label htmlFor="squareCount">Введите количество красных прямоугольных помидоров: </label>
      <input
        type="number"
        id="squareCount"
        value={count}
        onChange={handleInputChange}
        min="0"

      />
      <div >
        {renderSquares()}
      </div>
    </div>
  );
};

export default Squares;
