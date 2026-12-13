import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import { createPost, selectPostsState } from '../postsSlice';

const emptyForm = { name: '', description: '' };

export default function PostForm() {
  const dispatch = useDispatch();
  const { creating } = useSelector(selectPostsState);
  const [form, setForm] = useState(emptyForm);

  const canSubmit = form.name.trim() && form.description.trim() && !creating;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) return;
    const result = await dispatch(
      createPost({ name: form.name.trim(), description: form.description.trim() })
    );
    if (createPost.fulfilled.match(result)) setForm(emptyForm);
  };

  return (
    <form className="my-4 flex flex-col gap-3 sm:flex-row sm:items-center" onSubmit={handleSubmit} aria-label="Crear post">
      <Input
        name="name"
        aria-label="Nombre"
        placeholder="Nombre"
        maxLength={100}
        value={form.name}
        onChange={handleChange}
      />
      <Input
        name="description"
        aria-label="Descripción"
        placeholder="Descripción"
        maxLength={500}
        value={form.description}
        onChange={handleChange}
      />
      <Button type="submit" disabled={!canSubmit}>
        {creating ? 'Creando…' : 'Crear'}
      </Button>
    </form>
  );
}
