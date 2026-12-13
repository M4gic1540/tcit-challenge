import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import { filterChanged, selectFilter } from '../postsSlice';

export default function PostFilter() {
  const dispatch = useDispatch();
  const appliedFilter = useSelector(selectFilter);
  const [text, setText] = useState(appliedFilter);

  const handleSubmit = (event) => {
    event.preventDefault();
    dispatch(filterChanged(text));
  };

  const handleClear = () => {
    setText('');
    dispatch(filterChanged(''));
  };

  return (
    <form className="my-4 flex flex-col gap-3 sm:flex-row sm:items-center" onSubmit={handleSubmit} role="search">
      <Input
        type="search"
        aria-label="Filtro de nombre"
        placeholder="Filtro de nombre"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="flex gap-2 *:flex-1 sm:*:flex-none">
        {appliedFilter && (
          <Button variant="secondary" onClick={handleClear}>
            Limpiar
          </Button>
        )}
        <Button type="submit">Buscar</Button>
      </div>
    </form>
  );
}
